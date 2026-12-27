import { z } from "zod";

const envelopeSchema = z.object({ event: z.string().trim().min(1).max(100) });
const optionalEmail = z.string().trim().max(200).nullish();
const paymentEventSchema = z.object({
  event: z.enum(["payment.captured", "payment_link.paid"]),
  payload: z.object({
    payment: z.object({ entity: z.object({
      id: z.string().trim().min(1).max(100),
      email: optionalEmail,
      amount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
      currency: z.literal("INR"),
      status: z.literal("captured"),
      notes: z.union([z.object({ email: optionalEmail }), z.array(z.unknown())]).nullish(),
    }) }),
  }),
});
const refundEventSchema = z.object({
  event: z.enum(["refund.created", "refund.processed"]),
  payload: z.object({ refund: z.object({ entity: z.object({
    id: z.string().trim().min(1).max(100),
    payment_id: z.string().trim().min(1).max(100),
    amount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    currency: z.literal("INR"),
    status: z.enum(["pending", "processed", "failed"]),
  }) }) }),
});
const emailSchema = z.string().trim().email().max(200).transform((email) => email.toLowerCase());

export type ParsedPaymentNotification =
  | { kind: "ignored"; event: string }
  | { kind: "invalid" }
  | { kind: "payment"; eventType: string; paymentId: string; email: string | null; amountInr: number; amountPaise: number }
  | { kind: "refund"; eventType: "refund.created" | "refund.processed"; refundId: string; paymentId: string; amountPaise: number; status: string };

/** Only signed, documented notifications enter reconciliation. */
export function parsePaymentNotification(input: unknown): ParsedPaymentNotification {
  const envelope = envelopeSchema.safeParse(input);
  if (!envelope.success) return { kind: "invalid" };
  if (envelope.data.event === "refund.created" || envelope.data.event === "refund.processed") {
    const parsed = refundEventSchema.safeParse(input);
    if (!parsed.success) return { kind: "invalid" };
    const refund = parsed.data.payload.refund.entity;
    if (parsed.data.event === "refund.processed" && refund.status !== "processed") return { kind: "invalid" };
    return { kind: "refund", eventType: parsed.data.event, refundId: refund.id, paymentId: refund.payment_id, amountPaise: refund.amount, status: refund.status };
  }
  if (envelope.data.event !== "payment.captured" && envelope.data.event !== "payment_link.paid") {
    return { kind: "ignored", event: envelope.data.event };
  }
  const parsed = paymentEventSchema.safeParse(input);
  if (!parsed.success) return { kind: "invalid" };
  const payment = parsed.data.payload.payment.entity;
  const notesEmail = payment.notes && !Array.isArray(payment.notes) ? payment.notes.email : null;
  const email = emailSchema.safeParse(payment.email || notesEmail || "");
  return {
    kind: "payment", eventType: parsed.data.event, paymentId: payment.id,
    // Missing/invalid payer email needs manual review, not silent loss of the payment.
    email: email.success ? email.data : null,
    amountInr: payment.amount / 100, amountPaise: payment.amount,
  };
}
