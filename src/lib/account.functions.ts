import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { COURSE_NAME } from "@/lib/site";

export type AccountSnapshot = {
  profile: {
    id: string;
    full_name: string | null;
    phone: string | null;
    email: string | null;
  };
  enrollments: {
    id: string;
    course: string;
    status: string;
    seat_number: number | null;
    created_at: string;
  }[];
  payments: {
    id: string;
    status: string;
    amount_paise: number | null;
    currency: string;
    method: string | null;
    paid_at: string;
    razorpay_payment_id: string | null;
  }[];
};

/** Reads the signed-in student's own profile, enrollment and payment rows (RLS-scoped). */
export const getAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AccountSnapshot> => {
    const { supabase, userId } = context;

    const [profile, enrollments, payments] = await Promise.all([
      supabase.from("profiles").select("id, full_name, phone, email").eq("id", userId).maybeSingle(),
      supabase
        .from("enrollments")
        .select("id, course, status, seat_number, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("payments")
        .select("id, status, amount_paise, currency, method, paid_at, razorpay_payment_id")
        .eq("user_id", userId)
        .order("paid_at", { ascending: false }),
    ]);

    if (profile.error) throw new Error(profile.error.message);

    return {
      profile: profile.data ?? { id: userId, full_name: null, phone: null, email: null },
      enrollments: enrollments.data ?? [],
      payments: payments.data ?? [],
    };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .inputValidator((input: { full_name: string; phone: string }) => input)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const fullName = data.full_name.trim();
    const phone = data.phone.trim();

    if (!fullName) throw new Error("Please enter your name.");

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, phone: phone || null, updated_at: new Date().toISOString() })
      .eq("id", userId);

    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Records the student's place in the cohort. Payment status stays a separate record. */
export const reserveSeat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const { error } = await supabase
      .from("enrollments")
      .upsert(
        { user_id: userId, course: COURSE_NAME, status: "pending", updated_at: new Date().toISOString() },
        { onConflict: "user_id,course" },
      );

    if (error) throw new Error(error.message);
    return { ok: true };
  });
