import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendPaymentConfirmation, type EmailRegistration } from "@/lib/razorpay-webhook.server";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";

vi.mock("@/lib/email-templates/send-email", () => ({ sendTemplateEmail: vi.fn() }));
const student: EmailRegistration = { id: "isolated", full_name: "Test Student", email: "test@example.com", plan: "basic", location: "salem", with_kit: false, amount_inr: 3800 };
beforeEach(() => { vi.mocked(sendTemplateEmail).mockReset(); });
describe("receipt sender retry contract (no emails sent)", () => {
  it("keeps the same payment-based idempotency key on redelivery", async () => {
    vi.mocked(sendTemplateEmail).mockResolvedValue({ sent: true });
    await sendPaymentConfirmation(student, "pay_test");
    await sendPaymentConfirmation(student, "pay_test");
    for (const call of vi.mocked(sendTemplateEmail).mock.calls) {
      expect(call[2]?.idempotencyKey).toBe("payment-confirmation-pay_test");
      expect(call[2]?.replyTo).toBe("lead@embeddly.in");
      expect(call[2]?.templateData?.['amountInr']).toBe(3800);
    }
    expect(sendTemplateEmail).toHaveBeenCalledTimes(2);
  });
  it("propagates a temporary send failure so the webhook can retry", async () => {
    vi.mocked(sendTemplateEmail).mockRejectedValueOnce(new Error("simulated outage")).mockResolvedValue({ sent: true });
    await expect(sendPaymentConfirmation(student, "pay_test")).rejects.toThrow("simulated outage");
    await expect(sendPaymentConfirmation(student, "pay_test")).resolves.toMatchObject({ sent: true });
    expect(vi.mocked(sendTemplateEmail).mock.calls[1]?.[2]?.idempotencyKey).toBe("payment-confirmation-pay_test");
  });
  it("does not bypass recipient suppression", async () => {
    vi.mocked(sendTemplateEmail).mockResolvedValue({ sent: false, reason: "recipient_suppressed" });
    await expect(sendPaymentConfirmation(student, "pay_test")).resolves.toMatchObject({ sent: false, reason: "recipient_suppressed", retryAfterSeconds: null });
  });
});
