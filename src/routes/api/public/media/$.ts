import { createFileRoute } from "@tanstack/react-router";
import { isPublishedMedia, MEDIA_BUCKET, MEDIA_PATH_PATTERN, SITE_CONTENT_KEY } from "@/lib/site-content";

/**
 * Public, read-only address for website images and videos the administrator
 * uploaded. A file is readable only while the published content uses it, so
 * draft uploads and files removed from the website stay private.
 */
export const Route = createFileRoute("/api/public/media/$")({
  staticData: { sitemap: false },
  server: { handlers: {
    GET: async ({ params }) => {
      const path = params._splat ?? "";
      if (!MEDIA_PATH_PATTERN.test(path)) return new Response("Not found", { status: 404 });
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const published = await supabaseAdmin
        .from("content_publications")
        .select("content")
        .eq("page_key", SITE_CONTENT_KEY)
        .maybeSingle();
      if (published.error || !isPublishedMedia(published.data?.content, path)) return new Response("Not found", { status: 404 });
      const { data, error } = await supabaseAdmin.storage.from(MEDIA_BUCKET).createSignedUrl(path, 3600);
      if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });
      return new Response(null, {
        status: 302,
        headers: { Location: data.signedUrl, "Cache-Control": "public, max-age=1800" },
      });
    },
  } },
});
