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

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: already } = await supabaseAdmin.from("registrations").select("id").eq("razorpay_payment_id", paymentId).maybeSingle();
  if (already) return json({ received: true, duplicate: true });

  // Match the most recent pending registration with the same email and exact amount.
  const { data: reg } = await supabaseAdmin
    .from("registrations")
    .select("id")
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
  return json({ received: true, matched: true });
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
