import { beforeEach, describe, expect, it, vi } from "vitest";
import { notifyOwnerOfRequest, submitComplaint, type RequestStore } from "@/lib/requests.server";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";

vi.mock("@/lib/email-templates/send-email", () => ({ sendTemplateEmail: vi.fn() }));
beforeEach(() => { vi.mocked(sendTemplateEmail).mockReset(); });
describe("request email triggers (no real emails)", () => {
  it.each(["grievance", "refund"] as const)("sends %s alerts to the fixed inbox and confirmations to the submitter", async (type) => {
    vi.mocked(sendTemplateEmail).mockResolvedValue({ sent: true });
    const saved = { type, id: "saved-id", reference: "REFERENCE", fullName: "Student", email: "student@example.com" };
    await notifyOwnerOfRequest(saved);
    await notifyOwnerOfRequest(saved);
    expect(sendTemplateEmail).toHaveBeenCalledWith("request-alert", "lead@embeddly.in", expect.objectContaining({ idempotencyKey: `request-alert-${type}-saved-id` }));
    expect(sendTemplateEmail).toHaveBeenCalledWith("request-confirmation", "student@example.com", expect.objectContaining({ idempotencyKey: `request-confirmation-${type}-saved-id`, templateData: expect.objectContaining({ reference: "REFERENCE" }) }));
  });
  it("keeps a saved complaint and its reference when both emails fail", async () => {
    vi.mocked(sendTemplateEmail).mockRejectedValue(new Error("email domain unverified"));
    const store: RequestStore = { insertGrievance: vi.fn().mockResolvedValue({ id: "saved-id" }), insertRefund: vi.fn(), audit: vi.fn().mockResolvedValue(true) };
    const saved = await submitComplaint({ fullName: "Student", email: "student@example.com", category: "Other", description: "A sufficiently detailed complaint." }, { store, notify: notifyOwnerOfRequest });
    expect(saved.reference).toMatch(/^CMP-/);
    expect(sendTemplateEmail).toHaveBeenCalledTimes(2);
  });
  it("never sends emails for a failed save", async () => {
    const store: RequestStore = { insertGrievance: vi.fn().mockResolvedValue("error"), insertRefund: vi.fn(), audit: vi.fn() };
    await expect(submitComplaint({ fullName: "Student", email: "student@example.com", category: "Other", description: "A sufficiently detailed complaint." }, { store, notify: notifyOwnerOfRequest })).rejects.toThrow("couldn't save");
    expect(sendTemplateEmail).not.toHaveBeenCalled();
  });
});