import { buildReference, complaintSchema, refundRequestSchema } from "@/lib/requests";
import { submitComplaint, submitRefundRequest, type InsertResult, type RequestStore } from "@/lib/requests.server";
import { registrationSchema } from "@/lib/registration";

const complaint = { fullName: "Test Student", email: "Test@Example.com", category: "Registration or payment" as const, description: "My payment went through but no receipt arrived." };
const refund = { fullName: "Test Student", email: "test@example.com", courseName: "Embeddly 2.0 — Basic Plan", paymentReference: "pay_TEST123456", reason: "I paid more than once" as const, explanation: "" };
const now = () => new Date("2026-12-27T08:00:00Z");

function memoryStore(results: InsertResult[] = []) {
  const grievances: Record<string, unknown>[] = [];
  const refunds: Record<string, unknown>[] = [];
  const audits: { type: string; id: string }[] = [];
  const next = (): InsertResult => results.shift() ?? { id: `id-${grievances.length + refunds.length}` };
  const store: RequestStore = {
    async insertGrievance(row) { const r = next(); if (typeof r === "object") grievances.push(row); return r; },
    async insertRefund(row) { const r = next(); if (typeof r === "object") refunds.push(row); return r; },
    async audit(type, id) { audits.push({ type, id }); return true; },
  };
  return { store, grievances, refunds, audits };
}

describe("complaint and refund request rules", () => {
  it("gives complaints a CMP reference and refund requests a REF reference", () => {
    const random = new Uint8Array([0, 1, 2, 3, 4, 5]);
    expect(buildReference("CMP", now(), random)).toBe("CMP-20261227-234567");
    expect(buildReference("REF", now(), random)).toBe("REF-20261227-234567");
  });

  it("stores a complaint as received with a history record and tells the owner once", async () => {
    const { store, grievances, audits } = memoryStore();
    const notified: string[] = [];
    const result = await submitComplaint(complaintSchema.parse(complaint), { store, now, notify: async (s) => { notified.push(s.reference); } });
    expect(result.reference).toMatch(/^CMP-20261227-[2-9A-HJ-NP-Z]{6}$/);
    expect(grievances).toEqual([expect.objectContaining({ reference: result.reference, email: "test@example.com", category: "Registration or payment" })]);
    expect(audits).toEqual([{ type: "grievance", id: "id-0" }]);
    expect(notified).toEqual([result.reference]);
  });

  it("stores a refund request without changing anything else", async () => {
    const { store, refunds, grievances, audits } = memoryStore();
    const result = await submitRefundRequest(refundRequestSchema.parse(refund), { store, now });
    expect(result.reference).toMatch(/^REF-20261227-/);
    expect(refunds).toEqual([expect.objectContaining({ payment_reference: "pay_TEST123456", explanation: null })]);
    expect(grievances).toEqual([]);
    expect(audits).toEqual([{ type: "refund", id: "id-0" }]);
  });

  it("retries with a new reference when one is already taken", async () => {
    const { store, grievances } = memoryStore(["duplicate"]);
    await expect(submitComplaint(complaintSchema.parse(complaint), { store, now })).resolves.toHaveProperty("reference");
    expect(grievances).toHaveLength(1);
  });

  it("reports a failure instead of a reference when nothing was saved", async () => {
    const { store, audits } = memoryStore(["error"]);
    await expect(submitComplaint(complaintSchema.parse(complaint), { store, now })).rejects.toThrow("couldn't save");
    expect(audits).toEqual([]);
  });

  it("rejects incomplete or unexpected input", () => {
    expect(complaintSchema.safeParse({ ...complaint, description: "too short" }).success).toBe(false);
    expect(complaintSchema.safeParse({ ...complaint, category: "Something else" }).success).toBe(false);
    expect(complaintSchema.safeParse({ ...complaint, status: "resolved" }).success).toBe(false);
    expect(refundRequestSchema.safeParse({ ...refund, paymentReference: "" }).success).toBe(false);
    expect(refundRequestSchema.safeParse({ ...refund, email: "not-an-email" }).success).toBe(false);
  });
});

describe("enrolment consent choices", () => {
  const valid = { fullName: "Test Student", phone: "9876543210", email: "test@example.com", college: "Test College", department: "ECE", year: "2nd", plan: "basic", location: "salem", withKit: false, ageConfirmed: true, confirmed: true, registrationConsent: true, courseCommunicationsConsent: true, marketingConsent: false };

  it("requires consent to registration processing", () => expect(registrationSchema.safeParse({ ...valid, registrationConsent: false }).success).toBe(false));
  it("requires consent to course communications", () => expect(registrationSchema.safeParse({ ...valid, courseCommunicationsConsent: false }).success).toBe(false));
  it("lets a student enrol with or without marketing consent", () => {
    expect(registrationSchema.safeParse(valid).success).toBe(true);
    expect(registrationSchema.safeParse({ ...valid, marketingConsent: true }).success).toBe(true);
  });
});
