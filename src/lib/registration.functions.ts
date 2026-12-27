import { createServerFn } from "@tanstack/react-start";
import { paymentLinkFor, totalFor, requireMatchingCheckout } from "./plans";
import { z } from "zod";
import { registrationSchema } from "./registration";
import { requireHumanVerification } from "./turnstile.server";
import { PRIVACY_NOTICE_VERSION } from "./legal";

const submissionSchema = registrationSchema.extend({ turnstileToken: z.string().trim().min(1).max(2048) });

export const createRegistration = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => submissionSchema.parse(input))
  .handler(async ({ data }) => {
    await requireHumanVerification(data.turnstileToken, process.env["TURNSTILE_SECRET_KEY"]);
    const amount = totalFor(data.plan);
    requireMatchingCheckout(amount);
    // Server clock only: consent evidence carries no IP address or device details.
    const consentedAt = new Date().toISOString();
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
        privacy_notice_version: PRIVACY_NOTICE_VERSION,
        registration_consent_at: consentedAt,
        course_communications_consent_at: consentedAt,
        marketing_consent: data.marketingConsent,
        marketing_consent_at: data.marketingConsent ? consentedAt : null,
        age_confirmed_at: consentedAt,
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
