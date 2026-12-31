import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { isContentAdmin } from "./site-content";

/** Verify the current caller before accessing server-only student registrations. */
export async function requirePaymentsAdmin(client: SupabaseClient<Database>) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user || !data.user.email_confirmed_at) throw new Error("Administrator access required.");
  const role = await client.from("user_roles").select("role").eq("user_id", data.user.id).eq("role", "admin").maybeSingle();
  if (role.error || !isContentAdmin(data.user.email, role.data !== null)) throw new Error("Administrator access required.");
}