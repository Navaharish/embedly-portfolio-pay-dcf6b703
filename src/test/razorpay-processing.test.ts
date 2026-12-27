import { webcrypto } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleRazorpayWebhook, signatureMatches, type EmailRegistration, type WebhookStore, type ReviewRecord, type RefundRecord } from "@/lib/razorpay-webhook.server";

// Isolated fixtures only: no Cloud client, Razorpay call or real email is used.
const secret = "isolated-test-signing-value";
const student = (id = "test-registration", amount = 3800): EmailRegistration => ({
  id, full_name: "Test Student", email: "student@example.com", plan: "basic", location: "salem", with_kit: false, amount_inr: amount,
});
const payment = (amount = 380000, paymentId = "pay_test") => ({
  event: "payment.captured", payload: { payment: { entity: { id: paymentId, email: "Student@Example.com", amount, currency: "INR", status: "captured" } } },
});
const refund = (event = "refund.created", id = "rfnd_test", amount = 380000) => ({
  event, payload: { refund: { entity: { id, payment_id: "pay_test", amount, currency: "INR", status: event === "refund.processed" ? "processed" : "pending" } } },
});
async function signed(body: unknown, rawOverride?: string) {
  const raw = rawOverride ?? JSON.stringify(body);
  const encoder = new TextEncoder();
  const key = await webcrypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await webcrypto.subtle.sign("HMAC", key, encoder.encode(raw));
  const signature = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return new Request("http://localhost/api/public/razorpay-webhook", { method: "POST", body: raw, headers: { "x-razorpay-signature": signature } });
}
function fixture(rows: EmailRegistration[] = [student()]) {
  const pending = [...rows];
  const paid = new Map<string, EmailRegistration>();
  const reviews = new Map<string, ReviewRecord>();
  const refunds = new Map<string, RefundRecord>();
  const store: WebhookStore = {
    findPaid: vi.fn(async (id) => paid.get(id) ?? null),
    hasReview: vi.fn(async (id) => reviews.has(id)),
    findPending: vi.fn(async (email, amount) => pending.filter((r) => r.email === email && r.amount_inr === amount).slice(0, 2)),
    markPaid: vi.fn(async (id, paymentId) => {
      const index = pending.findIndex((r) => r.id === id);
      if (index < 0) return null;
      const row = pending.splice(index, 1)[0];
      if (!row) return null;
      paid.set(paymentId, row); return row;
    }),
    saveReview: vi.fn(async (record) => { if (!reviews.has(record.razorpay_payment_id)) reviews.set(record.razorpay_payment_id, record); }),
    saveRefund: vi.fn(async (record) => { if (!refunds.has(record.reference)) refunds.set(record.reference, record); }),
  };
  const delivered = new Set<string>();
  const sendConfirmation = vi.fn(async (_r: EmailRegistration, paymentId: string): Promise<{ sent: boolean; retryAfterSeconds: number | null }> => { delivered.add(paymentId); return { sent: true, retryAfterSeconds: null }; });
  return { deps: { secret, store, sendConfirmation }, pending, paid, reviews, refunds, delivered };
}
beforeEach(() => { vi.stubGlobal("crypto", webcrypto); });

describe("isolated signed payment reconciliation", () => {
  it("verifies the exact raw body, not reserialised JSON", async () => {
    const req = await signed(payment(), `  ${JSON.stringify(payment())}\n`);
    const raw = await req.text();
    expect(await signatureMatches(raw, secret, req.headers.get("x-razorpay-signature")!)).toBe(true);
    expect(await signatureMatches(raw.trim(), secret, req.headers.get("x-razorpay-signature")!)).toBe(false);
  });
  it("rejects incorrect signatures without any storage operation", async () => {
    const f = fixture();
    const response = await handleRazorpayWebhook(new Request("http://localhost", { method: "POST", body: JSON.stringify(payment()), headers: { "x-razorpay-signature": "0".repeat(64) } }), f.deps);
    expect(response.status).toBe(401);
    expect(f.deps.store.findPaid).not.toHaveBeenCalled();
    expect(f.deps.store.saveReview).not.toHaveBeenCalled();
  });
  it("fails closed without a webhook secret", async () => {
    const f = fixture();
    expect((await handleRazorpayWebhook(await signed(payment()), { ...f.deps, secret: undefined })).status).toBe(503);
    expect(f.deps.store.findPaid).not.toHaveBeenCalled();
  });
  it("accepts ₹3,800 and marks exactly one pending fixture Paid", async () => {
    const f = fixture();
    expect((await handleRazorpayWebhook(await signed(payment()), f.deps)).status).toBe(200);
    expect(f.paid.size).toBe(1); expect(f.pending).toHaveLength(0); expect(f.delivered.size).toBe(1);
    expect(f.reviews.size).toBe(0);
  });
  it("supports payment_link.paid with the same captured-payment validation", async () => {
    const f = fixture();
    expect((await handleRazorpayWebhook(await signed({ ...payment(), event: "payment_link.paid" }), f.deps)).status).toBe(200);
    expect(f.paid.size).toBe(1);
  });
  it("ignores a failed payment without updating or sending a receipt", async () => {
    const f = fixture();
    await handleRazorpayWebhook(await signed({ ...payment(), event: "payment.failed" }), f.deps);
    expect(f.deps.store.markPaid).not.toHaveBeenCalled(); expect(f.delivered.size).toBe(0);
  });
  it("duplicate deliveries do not duplicate the Paid update or receipt", async () => {
    const f = fixture();
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    expect(f.deps.store.markPaid).toHaveBeenCalledTimes(1); expect(f.delivered.size).toBe(1);
  });
  it("concurrent deliveries cannot attach one payment to two registrations", async () => {
    const f = fixture();
    const requests = await Promise.all([signed(payment()), signed(payment())]);
    await Promise.all(requests.map((request) => handleRazorpayWebhook(request, f.deps)));
    expect(f.paid.size).toBe(1); expect(f.delivered.size).toBe(1); expect(f.reviews.size).toBe(0);
  });
  it("a payment already queued for review remains manual on redelivery", async () => {
    const f = fixture([]);
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    f.pending.push(student());
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    expect(f.paid.size).toBe(0); expect(f.reviews.size).toBe(1); expect(f.delivered.size).toBe(0);
  });
  it("ambiguous same-email/same-price registrations are review-only", async () => {
    const f = fixture([student("basic"), { ...student("robotics"), plan: "classic" }]);
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    expect(f.pending).toHaveLength(2); expect(f.paid.size).toBe(0); expect(f.delivered.size).toBe(0);
    expect(f.reviews.size).toBe(1); expect(f.reviews.get("pay_test")?.reason).toBe("ambiguous_registration");
  });
  it.each([4000, 3600])("keeps a historical ₹%i registration unchanged when ₹3,800 is paid", async (amount) => {
    const f = fixture([student("old", amount)]);
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    expect(f.pending[0]?.amount_inr).toBe(amount); expect(f.paid.size).toBe(0); expect(f.reviews.size).toBe(1);
    expect(f.delivered.size).toBe(0);
  });
  it("does not round an incorrect paise total to the stored amount", async () => {
    const f = fixture();
    await handleRazorpayWebhook(await signed(payment(380050)), f.deps);
    expect(f.paid.size).toBe(0); expect(f.reviews.get("pay_test")?.amount_paise).toBe(380050);
  });
  it("stores missing payer email for review instead of losing the event", async () => {
    const f = fixture(); const event = payment();
    const input = { ...event, payload: { payment: { entity: { ...event.payload.payment.entity, email: "" } } } };
    await handleRazorpayWebhook(await signed(input), f.deps);
    expect(f.reviews.get("pay_test")?.reason).toBe("missing_or_invalid_payer_email"); expect(f.paid.size).toBe(0);
  });
  it("returns 500 for a failed review save so a redelivery can finish it", async () => {
    const f = fixture([]);
    vi.mocked(f.deps.store.saveReview).mockRejectedValueOnce(new Error("simulated outage"));
    expect((await handleRazorpayWebhook(await signed(payment()), f.deps)).status).toBe(500);
    expect((await handleRazorpayWebhook(await signed(payment()), f.deps)).status).toBe(200);
    expect(f.reviews.size).toBe(1);
  });
  it("temporary email failure followed by redelivery sends a receipt without another Paid update", async () => {
    const f = fixture(); f.deps.sendConfirmation.mockRejectedValueOnce(new Error("simulated email outage"));
    expect((await handleRazorpayWebhook(await signed(payment()), f.deps)).status).toBe(500);
    expect(f.paid.size).toBe(1);
    expect((await handleRazorpayWebhook(await signed(payment()), f.deps)).status).toBe(200);
    expect(f.deps.store.markPaid).toHaveBeenCalledTimes(1); expect(f.delivered.size).toBe(1);
  });
  it("rate limited email returns Retry-After and preserves receipt retry", async () => {
    const f = fixture();
    f.deps.sendConfirmation.mockResolvedValueOnce({ sent: false, retryAfterSeconds: 60 });
    const response = await handleRazorpayWebhook(await signed(payment()), f.deps);
    expect(response.status).toBe(503); expect(response.headers.get("Retry-After")).toBe("60");
    await handleRazorpayWebhook(await signed(payment()), f.deps);
    expect(f.deps.store.markPaid).toHaveBeenCalledTimes(1);
  });
});

describe("review-only refund notifications", () => {
  it.each(["refund.created", "refund.processed"])("records %s without changing the student registration", async (event) => {
    const f = fixture([]); f.paid.set("pay_test", student());
    await handleRazorpayWebhook(await signed(refund(event)), f.deps);
    await handleRazorpayWebhook(await signed(refund(event)), f.deps);
    expect(f.refunds.size).toBe(1); expect(f.paid.get("pay_test")).toEqual(student());
    expect(f.deps.store.markPaid).not.toHaveBeenCalled(); expect(f.deps.sendConfirmation).not.toHaveBeenCalled();
  });
  it("preserves distinct partial refunds and out-of-order event notes", async () => {
    const f = fixture();
    for (const input of [refund("refund.processed"), refund(), refund("refund.created", "rfnd_partial", 10000)]) {
      await handleRazorpayWebhook(await signed(input), f.deps);
    }
    expect(f.refunds.size).toBe(3); expect(f.pending).toHaveLength(1);
  });
  it("returns 500 on failed refund persistence and succeeds on redelivery", async () => {
    const f = fixture(); vi.mocked(f.deps.store.saveRefund).mockRejectedValueOnce(new Error("simulated outage"));
    expect((await handleRazorpayWebhook(await signed(refund()), f.deps)).status).toBe(500);
    expect((await handleRazorpayWebhook(await signed(refund()), f.deps)).status).toBe(200);
    expect(f.refunds.size).toBe(1);
  });
  it("rejects a fractional refund amount without storage writes", async () => {
    const f = fixture();
    expect((await handleRazorpayWebhook(await signed(refund("refund.created", "rfnd_bad", 100.5)), f.deps)).status).toBe(400);
    expect(f.refunds.size).toBe(0);
  });
});
