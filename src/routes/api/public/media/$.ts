import { createFileRoute } from "@tanstack/react-router";
import { MEDIA_BUCKET, MEDIA_PATH_PATTERN } from "@/lib/site-content";

/**
 * Public, read-only address for website images and videos the administrator
 * uploaded. Only generated media names are accepted; nothing else is readable.
 */
export const Route = createFileRoute("/api/public/media/$")({
  staticData: { sitemap: false },
  server: { handlers: {
    GET: async ({ params }) => {
      const path = params._splat ?? "";
      if (!MEDIA_PATH_PATTERN.test(path)) return new Response("Not found", { status: 404 });
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data, error } = await supabaseAdmin.storage.from(MEDIA_BUCKET).createSignedUrl(path, 3600);
      if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });
      return new Response(null, {
        status: 302,
        headers: { Location: data.signedUrl, "Cache-Control": "public, max-age=1800" },
      });
    },
  } },
});
