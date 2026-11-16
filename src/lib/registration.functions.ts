import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { paymentLinkFor, totalFor } from "./plans";

export const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[0-9 ]{10,15}$/),
  email: z.string().trim().email().max(200),
  college: z.string().trim().min(2).max(150),
  department: z.string().trim().min(1).max(100),
  year: z.string().trim().min(1).max(30),
  plan: z.enum(["basic", "classic"]),
  location: z.enum(["salem", "chennai"]),
  withKit: z.boolean(),
  confirmed: z.literal(true),
});

export const createRegistration = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => registrationSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const amount = totalFor(data.plan, data.withKit);
    const { data: row, error } = await supabaseAdmin
      .from("registrations")
      .insert({
        full_name: data.fullName,
        phone: data.phone,
        email: data.email.toLowerCase(),
        college: data.college,
        department: data.department,
        year_of_study: data.year,
        plan: data.plan,
        location: data.location,
        with_kit: data.withKit,
        amount_inr: amount,
      })
      .select("id")
      .single();
    if (error || !row) throw new Error("Could not save your registration. Please try again.");
    const link = new URL(paymentLinkFor(data.plan, data.withKit));
    link.searchParams.set("email", data.email);
    link.searchParams.set("phone", data.phone.replace(/\D/g, "").slice(-10));
    link.searchParams.set("name", data.fullName);
    return { id: row.id, paymentUrl: link.toString() };
  });
