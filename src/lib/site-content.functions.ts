import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { parseSiteContent, SITE_CONTENT_KEY, type SiteContent } from "@/lib/site-content";

/** Public read of visitor-safe published content; null keeps the code content. */
export const getPublishedSiteContent = createServerFn({ method: "GET" }).handler(async (): Promise<SiteContent | null> => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  try {
    const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await client
      .from("content_publications")
      .select("content")
      .eq("page_key", SITE_CONTENT_KEY)
      .maybeSingle();
    if (error || !data) return null;
    return parseSiteContent(data.content);
  } catch (error) {
    console.error("Published content could not be read", error);
    return null;
  }
});
