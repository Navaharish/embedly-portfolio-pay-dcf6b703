import { z } from "zod";

const envelopeSchema = z.object({ event: z.string().trim().min(1).max(100) });
const optionalEmail = z.string().trim().max(200).nullish();
const paymentEventSchema = z.object({
  event: z.enum(["payment.captured", "payment_link.paid"]),
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: z.string().trim().min(1).max(100),
        email: optionalEmail,
        amount: z.number().int().positive(),
        currency: z.literal("INR"),
        status: z.literal("captured"),
        notes: z.union([
          z.object({ email: optionalEmail }),
          z.array(z.unknown()),
        ]).nullish(),
      }),
    }),
  }),
});
const emailSchema = z.string().trim().email().max(200).transform((email) => email.toLowerCase());

export type ParsedPaymentNotification =
  | { kind: "ignored"; event: string }
  | { kind: "invalid" }
  | { kind: "payment"; paymentId: string; email: string; amountInr: number };

/** Validate only documented events used by the hosted payment-page flow. */
export function parsePaymentNotification(input: unknown): ParsedPaymentNotification {
  const envelope = envelopeSchema.safeParse(input);
  if (!envelope.success) return { kind: "invalid" };
  if (envelope.data.event !== "payment.captured" && envelope.data.event !== "payment_link.paid") {
    return { kind: "ignored", event: envelope.data.event };
  }

  const parsed = paymentEventSchema.safeParse(input);
  if (!parsed.success) return { kind: "invalid" };
  const payment = parsed.data.payload.payment.entity;
  const notesEmail = payment.notes && !Array.isArray(payment.notes) ? payment.notes.email : null;
  const email = emailSchema.safeParse(payment.email || notesEmail || "");
  if (!email.success) return { kind: "invalid" };

  return {
    kind: "payment",
    paymentId: payment.id,
    email: email.data,
    // Keep paise exact. A non-whole-rupee value cannot equal an integer registration total.
    amountInr: payment.amount / 100,
  };
}
