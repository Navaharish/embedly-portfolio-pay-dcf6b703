import { createServerFn } from "@tanstack/react-start";
import { paymentLinkFor, totalFor, requireMatchingCheckout } from "./plans";
import { z } from "zod";
import { registrationSchema } from "./registration";
import { requireHumanVerification } from "./turnstile.server";

const submissionSchema = registrationSchema.extend({ turnstileToken: z.string().trim().min(1).max(2048) });

export const createRegistration = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => submissionSchema.parse(input))
  .handler(async ({ data }) => {
    await requireHumanVerification(data.turnstileToken, process.env["TURNSTILE_SECRET_KEY"]);
    const amount = totalFor(data.plan, data.promoCode);
    requireMatchingCheckout(amount);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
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
    const link = new URL(paymentLinkFor());
    link.searchParams.set("email", data.email);
    link.searchParams.set("phone", data.phone.replace(/\D/g, "").slice(-10));
    link.searchParams.set("name", data.fullName);
    return { id: row.id, paymentUrl: link.toString() };
  });
