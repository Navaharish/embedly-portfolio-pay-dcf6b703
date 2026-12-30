CREATE POLICY site_media_admin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'site-media'
    AND name ~ '^(images|videos)/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|mp4)$'
    AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    AND lower(((SELECT auth.jwt()) ->> 'email')) = 'admin@squaroots.com'
  );

CREATE POLICY site_media_admin_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'site-media'
    AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    AND lower(((SELECT auth.jwt()) ->> 'email')) = 'admin@squaroots.com'
  );