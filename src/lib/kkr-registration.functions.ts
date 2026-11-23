import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { KKR_FEE, KKR_PROGRAM_ID, KKR_ROBOTICS_PAYMENT_URL } from "./kkr";

const phone = z.string().trim().regex(/^\+?[0-9 ]{10,15}$/);
export const kkrSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  whatsapp: phone,
  email: z.string().trim().email().max(200),
  college: z.string().trim().min(2).max(150),
  department: z.string().trim().min(1).max(100),
  year: z.string().trim().min(1).max(30),
  city: z.string().trim().min(2).max(80),
  preferredLocation: z.string().trim().min(2).max(120),
  state: z.string().trim().min(2).max(80),
  interest: z.string().trim().min(5).max(1000),
  experience: z.string().trim().max(1000),
  c1: z.literal(true),
  c2: z.literal(true),
  c3: z.literal(true),
  c4: z.literal(true),
});

export const createKkrRegistration = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => kkrSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.toLowerCase();
    // Reuse a pending KKR registration for the same email so retries don't duplicate.
    const { data: existing } = await supabaseAdmin
      .from("registrations").select("id")
      .eq("program", KKR_PROGRAM_ID).eq("email", email).eq("payment_status", "pending")
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    const fields = {
      full_name: data.fullName, phone: data.whatsapp, whatsapp: data.whatsapp, email,
      college: data.college, department: data.department, year_of_study: data.year,
      city: data.city, state: data.state, preferred_location: data.preferredLocation,
      interest: data.interest, experience: data.experience || null,
      plan: "classic", location: data.preferredLocation.toLowerCase(), with_kit: true, kit_status: "Mandatory / Included",
      amount_inr: KKR_FEE, program: KKR_PROGRAM_ID,
    };
    const q = existing
      ? supabaseAdmin.from("registrations").update(fields).eq("id", existing.id).select("id").single()
      : supabaseAdmin.from("registrations").insert(fields).select("id").single();
    const { data: row, error } = await q;
    if (error || !row) throw new Error("Could not save your registration. Please try again.");
    const link = new URL(KKR_ROBOTICS_PAYMENT_URL);
    link.searchParams.set("email", data.email);
    link.searchParams.set("phone", data.whatsapp.replace(/\D/g, "").slice(-10));
    link.searchParams.set("name", data.fullName);
    return { id: row.id, paymentUrl: link.toString() };
  });
