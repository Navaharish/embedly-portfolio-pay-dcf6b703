import { buildReference, type ComplaintInput, type RefundRequestInput } from "./requests";

export type RequestType = "grievance" | "refund";
export type InsertResult = { id: string } | "duplicate" | "error";

export interface RequestStore {
  insertGrievance(row: { reference: string; full_name: string; email: string; category: string; description: string }): Promise<InsertResult>;
  insertRefund(row: { reference: string; full_name: string; email: string; course_name: string; payment_reference: string; reason: string; explanation: string | null }): Promise<InsertResult>;
  /** Records that a request was received; returns false when the record could not be written. */
  audit(type: RequestType, requestId: string): Promise<boolean>;
}

export interface RequestDeps {
  store: RequestStore;
  now?: () => Date;
  random?: () => Uint8Array;
  /** Tells the owner about a saved request; must never throw. */
  notify?: (saved: SavedRequest) => Promise<unknown>;
}

export type SavedRequest = { type: RequestType; id: string; reference: string; fullName: string; email: string };

export const REQUEST_SAVE_FAILED = "We couldn't save your request. Please try again.";

async function saveWithReference(
  type: RequestType,
  deps: RequestDeps,
  insert: (reference: string) => Promise<InsertResult>,
  contact: { fullName: string; email: string },
) {
  const now = deps.now ?? (() => new Date());
  const random = deps.random ?? (() => crypto.getRandomValues(new Uint8Array(6)));
  // A reference collision is astronomically rare; retry with a fresh one rather than fail the student.
  for (let attempt = 0; attempt < 3; attempt++) {
    const reference = buildReference(type === "grievance" ? "CMP" : "REF", now(), random());
    const result = await insert(reference);
    if (result === "error") throw new Error(REQUEST_SAVE_FAILED);
    if (result === "duplicate") continue;
    // The request is already stored, so a failed history record must not lose it.
    if (!(await deps.store.audit(type, result.id))) console.error(`[requests] audit record missing for ${type} ${reference}`);
    await deps.notify?.({ type, id: result.id, reference, ...contact });
    return { reference };
  }
  throw new Error(REQUEST_SAVE_FAILED);
}

export function submitComplaint(input: ComplaintInput, deps: RequestDeps) {
  return saveWithReference("grievance", deps, (reference) =>
    deps.store.insertGrievance({ reference, full_name: input.fullName, email: input.email, category: input.category, description: input.description }), input);
}

export function submitRefundRequest(input: RefundRequestInput, deps: RequestDeps) {
  return saveWithReference("refund", deps, (reference) =>
    deps.store.insertRefund({
      reference,
      full_name: input.fullName,
      email: input.email,
      course_name: input.courseName,
      payment_reference: input.paymentReference,
      reason: input.reason,
      explanation: input.explanation || null,
    }), input);
}

/** Server-role store: the three request tables accept no browser access at all. */
export async function createRequestStore(): Promise<RequestStore> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const outcome = (data: { id: string } | null, error: { code?: string } | null): InsertResult =>
    data ? { id: data.id } : error?.code === "23505" ? "duplicate" : "error";
  return {
    async insertGrievance(row) {
      const { data, error } = await supabaseAdmin.from("grievances").insert(row).select("id").single();
      return outcome(data, error);
    },
    async insertRefund(row) {
      const { data, error } = await supabaseAdmin.from("refund_requests").insert(row).select("id").single();
      return outcome(data, error);
    },
    async audit(type, requestId) {
      const { error } = await supabaseAdmin
        .from("request_audit_log")
        .insert({ request_type: type, request_id: requestId, action: "submitted", new_status: "received" });
      return !error;
    },
  };
}

/** Owner alert without the student's details: those stay in the backend tables. */
export async function notifyOwnerOfRequest(saved: SavedRequest) {
  const { sendTemplateEmail } = await import("./email-templates/send-email");
  const kind = saved.type === "grievance" ? "complaint" : "refund request";
  const results = await Promise.allSettled([
    sendTemplateEmail("request-alert", "lead@embeddly.in", { templateData: { kind, reference: saved.reference }, idempotencyKey: `request-alert-${saved.type}-${saved.id}`, replyTo: "lead@embeddly.in" }),
    sendTemplateEmail("request-confirmation", saved.email, { templateData: { kind, reference: saved.reference, fullName: saved.fullName }, idempotencyKey: `request-confirmation-${saved.type}-${saved.id}`, replyTo: "lead@embeddly.in" }),
  ]);
  // The saved reference remains valid even if either email cannot be delivered.
  for (const result of results) if (result.status === "rejected") console.error("Request email could not be sent; saved request retained");
}
