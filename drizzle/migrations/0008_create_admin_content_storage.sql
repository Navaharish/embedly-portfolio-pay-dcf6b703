CREATE TABLE public.content_drafts (
  page_key text PRIMARY KEY,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON TABLE public.content_drafts FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.content_drafts TO authenticated;
GRANT ALL ON TABLE public.content_drafts TO service_role;
ALTER TABLE public.content_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY content_drafts_admin_select ON public.content_drafts
FOR SELECT TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
);
CREATE POLICY content_drafts_admin_insert ON public.content_drafts
FOR INSERT TO authenticated WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
);
CREATE POLICY content_drafts_admin_update ON public.content_drafts
FOR UPDATE TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
) WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
);
CREATE POLICY content_drafts_admin_delete ON public.content_drafts
FOR DELETE TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
);

CREATE TABLE public.content_publications (
  page_key text PRIMARY KEY,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  published_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON TABLE public.content_publications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.content_publications TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.content_publications TO authenticated;
GRANT ALL ON TABLE public.content_publications TO service_role;
ALTER TABLE public.content_publications ENABLE ROW LEVEL SECURITY;
CREATE POLICY content_publications_read ON public.content_publications
FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY content_publications_admin_insert ON public.content_publications
FOR INSERT TO authenticated WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
);
CREATE POLICY content_publications_admin_update ON public.content_publications
FOR UPDATE TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
) WITH CHECK (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
);
CREATE POLICY content_publications_admin_delete ON public.content_publications
FOR DELETE TO authenticated USING (
  (select public.has_role((select auth.uid()), 'admin'))
  AND lower((select auth.jwt())->>'email') = 'admin@squaroots.com'
);