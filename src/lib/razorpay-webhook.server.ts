import { parsePaymentNotification, type ParsedPaymentNotification } from "./razorpay-webhook";

export type EmailRegistration = {
  id: string; full_name: string; email: string; plan: string;
  location: string; with_kit: boolean; amount_inr: number;
};
type PaymentNotice = Extract<ParsedPaymentNotification, { kind: "payment" }>;
type RefundNotice = Extract<ParsedPaymentNotification, { kind: "refund" }>;
export type ReviewRecord = {
  registration_id: string | null; razorpay_payment_id: string; event_type: string;
  payer_email: string | null; amount_paise: number; currency: string; reason: string;
};
export type RefundRecord = {
  reference: string; full_name: string; email: string; course_name: string;
  payment_reference: string; reason: string; explanation: string; status: "under_review";
};
export interface WebhookStore {
  findPaid(paymentId: string): Promise<EmailRegistration | null>;
  hasReview(paymentId: string): Promise<boolean>;
  findPending(email: string, amountInr: number): Promise<EmailRegistration[]>;
  markPaid(registrationId: string, paymentId: string): Promise<EmailRegistration | null>;
  saveReview(record: ReviewRecord): Promise<void>;
  saveRefund(record: RefundRecord): Promise<void>;
}
type EmailResult = { sent: boolean; reason?: string; retryAfterSeconds: number | null };
export type WebhookDependencies = {
  secret: string | undefined; store: WebhookStore;
  sendConfirmation(registration: EmailRegistration, paymentId: string): Promise<EmailResult>;
};

export async function signatureMatches(rawBody: string, secret: string, signature: string) {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const bytes = Uint8Array.from(signature.match(/.{2}/g) ?? [], (pair) => parseInt(pair, 16));
  return crypto.subtle.verify("HMAC", key, bytes, encoder.encode(rawBody));
}

export async function handleRazorpayWebhook(request: Request, deps: WebhookDependencies) {
  if (!deps.secret) return json({ received: false, reason: "webhook_not_configured" }, 503);
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!(await signatureMatches(rawBody, deps.secret, signature))) {
    // Says only why the notice was refused; never the signature, secret or payload.
    console.warn("Razorpay notification refused:", signature ? "signature does not match the saved webhook secret" : "no signature was sent (the webhook in Razorpay has no secret)");
    return json({ received: false, reason: "invalid_signature" }, 401);
  }
  let event: unknown;
  try { event = JSON.parse(rawBody); }
  catch { return json({ received: false, reason: "unparseable_body" }, 400); }
  const parsed = parsePaymentNotification(event);
  if (parsed.kind === "invalid") return json({ received: false, reason: "invalid_payload" }, 400);
  if (parsed.kind === "ignored") return json({ received: true, ignored: parsed.event });
  try {
    if (parsed.kind === "refund") return await recordRefund(parsed, deps.store);
    return await reconcilePayment(parsed, deps);
  } catch (error) {
    // No payer details, payloads or credentials are logged or returned.
    console.error("Razorpay notification processing failed", error instanceof Error ? error.message : "unknown failure");
    return json({ received: false, reason: "processing_failed" }, 500);
  }
}

async function recordReview(notice: PaymentNotice, store: WebhookStore, reason: string, registrationId: string | null = null) {
  await store.saveReview({
    registration_id: registrationId, razorpay_payment_id: notice.paymentId, event_type: notice.eventType,
    payer_email: notice.email, amount_paise: notice.amountPaise, currency: "INR", reason,
  });
  return json({ received: true, review: true });
}

async function reconcilePayment(notice: PaymentNotice, deps: WebhookDependencies) {
  const already = await deps.store.findPaid(notice.paymentId);
  if (already) return paymentResponse(already, notice.paymentId, deps, true);
  if (await deps.store.hasReview(notice.paymentId)) return json({ received: true, review: true, duplicate: true });
  if (!notice.email) return recordReview(notice, deps.store, "missing_or_invalid_payer_email");
  const matches = await deps.store.findPending(notice.email, notice.amountInr);
  // Never choose the newest of multiple same-email, same-amount registrations.
  if (matches.length !== 1) return recordReview(notice, deps.store, matches.length > 1 ? "ambiguous_registration" : "no_exact_registration_match");
  const registration = matches[0];
  if (!registration) return recordReview(notice, deps.store, "no_exact_registration_match");
  const paid = await deps.store.markPaid(registration.id, notice.paymentId);
  if (!paid) {
    // A concurrent delivery may have won; preserve the receipt retry path.
    const concurrent = await deps.store.findPaid(notice.paymentId);
    if (concurrent) return paymentResponse(concurrent, notice.paymentId, deps, true);
    return recordReview(notice, deps.store, "registration_changed", registration.id);
  }
  return paymentResponse(paid, notice.paymentId, deps, false);
}

async function recordRefund(notice: RefundNotice, store: WebhookStore) {
  const registration = await store.findPaid(notice.paymentId);
  // One immutable note for each refund ID + event kind. Partial refunds and
  // out-of-order delivery cannot overwrite or reopen another review note.
  await store.saveRefund({
    reference: `RZP:${notice.refundId}:${notice.eventType}`,
    full_name: registration?.full_name ?? "Not supplied by Razorpay",
    email: registration?.email ?? "",
    course_name: registration ? `Stored plan: ${registration.plan}` : "Registration not matched",
    payment_reference: notice.paymentId,
    reason: notice.eventType,
    explanation: `Refund ${notice.refundId}; amount ${notice.amountPaise} paise; currency INR; reported status ${notice.status}. Manual review only; registration status unchanged.`,
    status: "under_review",
  });
  return json({ received: true, review: true });
}

async function paymentResponse(registration: EmailRegistration, paymentId: string, deps: WebhookDependencies, duplicate: boolean) {
  // Stable payment-based idempotency key is enforced by the real sender.
  const email = await deps.sendConfirmation(registration, paymentId);
  if (email.retryAfterSeconds) return new Response(JSON.stringify({ received: false, reason: "email_rate_limited" }), {
    status: 503, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Retry-After": String(email.retryAfterSeconds) },
  });
  return json({ received: true, matched: true, duplicate, email });
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

export async function createWebhookStore(): Promise<WebhookStore> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const fields = "id, full_name, email, plan, location, with_kit, amount_inr";
  return {
    async findPaid(paymentId) {
      const { data, error } = await supabaseAdmin.from("registrations").select(fields).eq("razorpay_payment_id", paymentId).eq("payment_status", "paid").maybeSingle();
      if (error) throw new Error("Payment lookup failed");
      return data;
    },
    async hasReview(paymentId) {
      const { data, error } = await supabaseAdmin.from("payment_reviews").select("id").eq("razorpay_payment_id", paymentId).maybeSingle();
      if (error) throw new Error("Payment review lookup failed");
      return !!data;
    },
    async findPending(email, amountInr) {
      // registrations.amount_inr is an integer: avoid sending fractional paise
      // totals into an integer filter, which PostgreSQL would reject.
      if (!Number.isInteger(amountInr)) return [];
      const { data, error } = await supabaseAdmin.from("registrations").select(fields).eq("email", email).eq("amount_inr", amountInr).eq("payment_status", "pending").is("razorpay_payment_id", null).order("id").limit(2);
      if (error) throw new Error("Registration lookup failed");
      return data ?? [];
    },
    async markPaid(registrationId, paymentId) {
      const { data, error } = await supabaseAdmin.from("registrations").update({ payment_status: "paid", razorpay_payment_id: paymentId, paid_at: new Date().toISOString() }).eq("id", registrationId).eq("payment_status", "pending").is("razorpay_payment_id", null).select(fields).maybeSingle();
      if (error) throw new Error("Payment update failed");
      return data;
    },
    async saveReview(record) {
      const { error } = await supabaseAdmin.from("payment_reviews").upsert(record, { onConflict: "razorpay_payment_id", ignoreDuplicates: true });
      if (error) throw new Error("Payment review save failed");
    },
    async saveRefund(record) {
      const { error } = await supabaseAdmin.from("refund_requests").upsert(record, { onConflict: "reference", ignoreDuplicates: true });
      if (error) throw new Error("Refund review save failed");
    },
  };
}

/** Monitored inbox that receives students' replies to the receipt. */
export const RECEIPT_REPLY_TO = "lead@embeddly.in";

export async function sendPaymentConfirmation(registration: EmailRegistration, paymentId: string): Promise<EmailResult> {
  const { EmailAPIError } = await import("@lovable.dev/email-js");
  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    const sends = await Promise.allSettled([sendTemplateEmail("payment-confirmation", registration.email, {
      templateData: {
        fullName: registration.full_name,
        plan: registration.plan === "classic" ? "Classic Plan" : "Embeddly 2.0 Workshop",
        location: registration.location === "chennai" ? "Chennai" : "Salem",
        withKit: registration.with_kit, amountInr: registration.amount_inr, paymentId,
      },
      idempotencyKey: `payment-confirmation-${paymentId}`,
      replyTo: RECEIPT_REPLY_TO,
    }), sendTemplateEmail("payment-alert", "lead@embeddly.in", {
      templateData: { fullName: registration.full_name, amountInr: registration.amount_inr, paymentId },
      idempotencyKey: `payment-alert-${paymentId}`,
      replyTo: RECEIPT_REPLY_TO,
    })]);
    // Attempt both independently; a temporary failure preserves webhook redelivery.
    const failure = sends.find((send) => send.status === "rejected");
    if (failure?.status === "rejected") throw failure.reason;
    const receipt = sends[0];
    if (!receipt || receipt.status !== "fulfilled") throw new Error("Receipt send did not finish");
    const result = receipt.value;
    return result.sent ? { sent: true, retryAfterSeconds: null } : { sent: false, reason: result.reason, retryAfterSeconds: null };
  } catch (error) {
    if (error instanceof EmailAPIError) {
      // Keep the provider retry path alive even when the registration is already Paid.
      if (error.status === 429) return { sent: false, reason: "rate_limited", retryAfterSeconds: error.retryAfterSeconds ?? 60 };
    }
    throw error;
  }
}
