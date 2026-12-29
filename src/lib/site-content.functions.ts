import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  isContentAdmin,
  MEDIA_BUCKET,
  MEDIA_ROUTE_PREFIX,
  parseSiteContent,
  SITE_CONTENT_KEY,
  UPLOAD_TYPES,
  type SiteContent,
} from "@/lib/site-content";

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

/** Issues a one-time upload slot to the verified content administrator only. */
export const createMediaUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ contentType: z.enum(["image/jpeg", "image/png", "image/webp", "video/mp4"]) }).parse(data))
  .handler(async ({ data, context }) => {
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : null;
    const { data: hasRole, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !isContentAdmin(email, hasRole === true)) throw new Error("Forbidden");

    const type = UPLOAD_TYPES[data.contentType];
    const path = `${type.folder}/${crypto.randomUUID()}.${type.extension}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: upload, error } = await supabaseAdmin.storage.from(MEDIA_BUCKET).createSignedUploadUrl(path);
    if (error || !upload) {
      console.error("Upload slot could not be created", error);
      throw new Error("The upload could not be started");
    }
    return { path, token: upload.token, url: `${MEDIA_ROUTE_PREFIX}${path}` };
  });
