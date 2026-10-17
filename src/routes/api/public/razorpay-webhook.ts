import { createFileRoute } from "@tanstack/react-router";

import { COURSE_NAME } from "@/lib/site";

export const Route = createFileRoute("/api/public/razorpay-webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => handleWebhook(request),
    },
  },
});

const PAID_STATUSES = new Set(["captured", "succeeded", "processed", "paid", "completed"]);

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

  let event: Record<string, any>;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ received: false, reason: "unparseable_body" }, 400);
  }

  const eventType: string = typeof event.event === "string" ? event.event : "";
  const payload = (event.payload ?? {}) as Record<string, any>;
  const link = (payload.payment_link?.entity ?? {}) as Record<string, any>;
  const payment = (payload.payment?.entity ?? {}) as Record<string, any>;
  const refund = (payload.refund?.entity ?? {}) as Record<string, any>;

  const expectedLinkId = process.env["RAZORPAY_PAYMENT_LINK_ID"];
  if (expectedLinkId && typeof link.id === "string" && link.id !== expectedLinkId) {
    return json({ received: true, ignored: "other_payment_link" });
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  if (eventType === "refund.processed" || eventType === "refund.created") {
    const paymentId = asString(refund.payment_id) ?? asString(payment.id);
    if (!paymentId) return json({ received: true, ignored: "no_payment_reference" });

    const { data: existing } = await supabaseAdmin
      .from("payments")
      .select("user_id")
      .eq("razorpay_payment_id", paymentId)
      .maybeSingle();

    if (!existing?.user_id) return json({ received: true, ignored: "unknown_payment" });

    await supabaseAdmin
      .from("payments")
      .update({ status: eventType === "refund.processed" ? "refunded" : "refund_pending" })
      .eq("razorpay_payment_id", paymentId);

    if (eventType === "refund.processed") {
      await supabaseAdmin
        .from("enrollments")
        .update({ status: "pending", updated_at: new Date().toISOString() })
        .eq("user_id", existing.user_id)
        .eq("course", COURSE_NAME);
    }

    return json({ received: true, refunded: true });
  }

  const paymentId = asString(payment.id) ?? asString(link.last_payment_id);
  const email = normalizeEmail(
    asString(link.customer_details?.email) ??
      asString(link.prefill?.email) ??
      asString(payload.order?.entity?.customer_details?.email) ??
      asString(payment.email),
  );

  if (!paymentId || !email) {
    return json({ received: true, ignored: "missing_payment_or_email" });
  }

  // Only a verified account email can claim a payment — a stranger typing
  // someone else's address into the checkout form must not unlock a seat.
  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("id, email")
    .eq("email", email)
    .maybeSingle();

  if (!profile?.id) {
    return json({ received: true, matched: false, reason: "no_account_for_email" });
  }

  const amountPaise = asNumber(payment.amount) ?? asNumber(link.amount_paid) ?? asNumber(link.amount);
  const status = asString(payment.status) ?? "captured";

  const { error: paymentError } = await supabaseAdmin
    .from("payments")
    .upsert(
      {
        user_id: profile.id,
        razorpay_payment_id: paymentId,
        razorpay_order_id: asString(payment.order_id) ?? asString(link.order_id) ?? null,
        razorpay_payment_link_id: asString(link.id) ?? null,
        amount_paise: amountPaise,
        currency: asString(payment.currency) ?? asString(link.currency) ?? "INR",
        method: asString(payment.method) ?? null,
        status,
        paid_at: new Date().toISOString(),
      },
      { onConflict: "razorpay_payment_id" },
    );

  if (paymentError) {
    return json({ received: false, reason: paymentError.message }, 500);
  }

  if (PAID_STATUSES.has(status.toLowerCase())) {
    await supabaseAdmin
      .from("enrollments")
      .upsert(
        { user_id: profile.id, course: COURSE_NAME, status: "confirmed", updated_at: new Date().toISOString() },
        { onConflict: "user_id,course" },
      );
  }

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
  const expected = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

  if (expected.length !== signature.length) return false;

  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  }
  return difference === 0;
}

function normalizeEmail(value: string | null) {
  return value ? value.trim().toLowerCase() : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
