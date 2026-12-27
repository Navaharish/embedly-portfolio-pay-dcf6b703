import { z } from "zod";

export const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[0-9 ]{10,15}$/),
  email: z.string().trim().email().max(200),
  college: z.string().trim().min(2).max(150),
  department: z.string().trim().min(1).max(100),
  year: z.string().trim().min(1).max(30),
  plan: z.literal("basic"),
  location: z.literal("salem"),
  withKit: z.literal(false),
  ageConfirmed: z.literal(true),
  confirmed: z.literal(true),
}).strict();
