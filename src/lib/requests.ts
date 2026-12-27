import { z } from "zod";

export const COMPLAINT_CATEGORIES = [
  "Privacy or personal information",
  "Training quality or delivery",
  "Trainer or staff conduct",
  "Schedule or attendance",
  "Learning materials or equipment",
  "Registration or payment",
  "Internship or certificate",
  "Training facilities",
  "Other",
] as const;

export const REFUND_REASONS = [
  "I want to cancel my registration",
  "The program was cancelled by Embeddly",
  "The program was postponed or rescheduled",
  "I paid more than once",
  "Payment was deducted but registration was not confirmed",
  "Other",
] as const;

const name = z.string().trim().min(2).max(100);
const email = z.string().trim().toLowerCase().email().max(200);

export const complaintSchema = z.object({
  fullName: name,
  email,
  category: z.enum(COMPLAINT_CATEGORIES),
  description: z.string().trim().min(20).max(2000),
}).strict();

export const refundRequestSchema = z.object({
  fullName: name,
  email,
  courseName: z.string().trim().min(2).max(150),
  paymentReference: z.string().trim().min(4).max(100),
  reason: z.enum(REFUND_REASONS),
  explanation: z.string().trim().max(2000),
}).strict();

export type ComplaintInput = z.infer<typeof complaintSchema>;
export type RefundRequestInput = z.infer<typeof refundRequestSchema>;

// No 0/O or 1/I, so a reference read over the phone is unambiguous.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function buildReference(prefix: "CMP" | "REF", now: Date, random: Uint8Array) {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  const code = Array.from(random.slice(0, 6), (byte) => ALPHABET[byte % ALPHABET.length]).join("");
  return `${prefix}-${day}-${code}`;
}
