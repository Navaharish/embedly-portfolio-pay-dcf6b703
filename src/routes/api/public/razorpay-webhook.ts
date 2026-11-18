import { createFileRoute } from "@tanstack/react-router";


export const Route = createFileRoute("/api/public/razorpay-webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => handleWebhook(request),
    },
  },
});


async function handleWebhook(request: Request) {
  const secret = process.env["RAZORPAY_WEBHOOK_SECRET"];
  if (!secret) {
    return json({ received: false, reason: "webhook_not_configured" }, 503);
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  if (!(await signatureMatches(rawBody, secret, signature))) {
    return json({ received: false, reason: "invalid_signature" }, 401);
  }

  let event: unknown;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ received: false, reason: "unparseable_body" }, 400);
  }

  const eventType = text(event, "event") ?? "";
  const payment = path(event, "payload", "payment", "entity");
  if (eventType !== "payment.captured" && eventType !== "payment_link.paid" && eventType !== "payment_page.paid") {
    return json({ received: true, ignored: eventType });
  }
  const paymentId = text(payment, "id");
  const email = normalizeEmail(text(payment, "email") ?? text(payment, "notes", "email"));
  const amountPaise = number(payment, "amount");
  if (!paymentId || !email || !amountPaise || text(payment, "status") !== "captured") {
    return json({ received: true, ignored: "missing_or_uncaptured" });
  }

  const registrationFields = "id, full_name, email, plan, location, with_kit, amount_inr";
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: already } = await supabaseAdmin
    .from("registrations")
    .select(registrationFields)
    .eq("razorpay_payment_id", paymentId)
    .maybeSingle();
  if (already) return paymentResponse(already, paymentId, { received: true, duplicate: true });

  // Match the most recent pending registration with the same email and exact amount.
  const { data: reg } = await supabaseAdmin
    .from("registrations")
    .select(registrationFields)
    .eq("email", email)
    .eq("amount_inr", Math.round(amountPaise / 100))
    .eq("payment_status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!reg) return json({ received: true, matched: false });

  const { error } = await supabaseAdmin
    .from("registrations")
    .update({ payment_status: "paid", razorpay_payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq("id", reg.id);
  if (error) return json({ received: false }, 500);
  return paymentResponse(reg, paymentId, { received: true, matched: true });
}

type EmailRegistration = {
  id: string;
  full_name: string;
  email: string;
  plan: string;
  location: string;
  with_kit: boolean;
  amount_inr: number;
};

async function paymentResponse(
  registration: EmailRegistration,
  paymentId: string,
  result: Record<string, unknown>,
) {
  try {
    const email = await sendPaymentConfirmation(registration, paymentId);
    if (email.retryAfterSeconds) {
      return new Response(JSON.stringify({ received: false, reason: "email_rate_limited" }), {
        status: 503,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          "Retry-After": String(email.retryAfterSeconds),
        },
      });
    }
    return json({ ...result, email });
  } catch (error) {
    console.error("Payment confirmed but confirmation email failed", { paymentId, error });
    return json({ received: false, reason: "email_failed" }, 500);
  }
}

async function sendPaymentConfirmation(registration: EmailRegistration, paymentId: string) {
  const { EmailAPIError } = await import("@lovable.dev/email-js");
  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    const result = await sendTemplateEmail("payment-confirmation", registration.email, {
      templateData: {
        fullName: registration.full_name,
        plan: registration.plan === "classic" ? "Classic Plan" : "Basic Plan",
        location: registration.location === "chennai" ? "Chennai" : "Salem",
        withKit: registration.with_kit,
        amountInr: registration.amount_inr,
        paymentId,
      },
      idempotencyKey: `payment-confirmation-${paymentId}`,
    });
    return result.sent
      ? { sent: true as const, retryAfterSeconds: null }
      : { sent: false as const, reason: result.reason, retryAfterSeconds: null };
  } catch (error) {
    if (error instanceof EmailAPIError) {
      if (error.code === "domain_not_verified" || error.code === "emails_disabled") {
        return { sent: false as const, reason: error.code, retryAfterSeconds: null };
      }
      if (error.status === 429) {
        return {
          sent: false as const,
          reason: "rate_limited",
          retryAfterSeconds: error.retryAfterSeconds ?? 60,
        };
      }
    }
    throw error;
  }
}

async function signatureMatches(rawBody: string, secret: string, signature: string) {
  if (!signature) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  const expected = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  if (expected.length !== signature.length) return false;

  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  }
  return difference === 0;
}

function path(source: unknown, ...keys: string[]): unknown {
  let current = source;
  for (const key of keys) current = field(current, key);
  return current;
}

function field(source: unknown, key: string): unknown {
  if (typeof source !== "object" || source === null) return undefined;
  return (source as Record<string, unknown>)[key];
}

function text(source: unknown, ...keys: string[]): string | null {
  const value = path(source, ...keys);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function number(source: unknown, ...keys: string[]): number | null {
  const value = path(source, ...keys);
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;
}

function normalizeEmail(value: string | null) {
  return value ? value.trim().toLowerCase() : null;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
