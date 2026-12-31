import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getAdminPayments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ page: z.number().int().min(0).max(100000) }))
  .handler(async ({ context, data }) => {
    const { requirePaymentsAdmin } = await import("./admin-payments.server");
    await requirePaymentsAdmin(context.supabase);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const pageSize = 25;
    const result = await supabaseAdmin.from("registrations")
      .select("id, full_name, amount_inr, payment_status, razorpay_payment_id, created_at, paid_at, is_test")
      .order("created_at", { ascending: false }).order("id", { ascending: false })
      .range(data.page * pageSize, data.page * pageSize + pageSize);
    if (result.error) throw new Error("Payment records could not be loaded. Please try again.");
    return { rows: (result.data ?? []).slice(0, pageSize), hasNext: (result.data?.length ?? 0) > pageSize };
  });