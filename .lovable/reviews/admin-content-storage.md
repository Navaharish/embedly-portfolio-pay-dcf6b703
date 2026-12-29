# Admin content storage proposal

The content dashboard needs two new tables. Existing student, payment, profile, role and request tables, rows and policies will not be altered. Student registration stays anonymous. Only the verified account admin@squaroots.com with an existing admin role can manage content. No role is assigned by this SQL.

Drafts hold editable page content and media references. Publications hold only visitor-safe content explicitly published by the administrator. Keeping them separate prevents draft text or private asset references leaking through public reads. The application will validate content and media URLs, verify the admin account and role for every operation, and use private upload storage until publication. Storage buckets and their access policies require separate setup; this SQL does not create them.

## Proposed complete SQL — not applied

```sql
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
```

Both primary keys are indexed automatically. There are no foreign keys or additional indexed filters. No initial rows are inserted; the existing website content remains the fallback until the administrator explicitly publishes replacement content. The public-read policy applies only to the new visitor-safe publication table, never to student data.

## Backup and rollback

Before approval, confirm the newest backup timestamp under More → Database → Manage → Backups. Earlier conversation evidence reports 26 December 2026 at 16:47:19 UTC; it is not proof of today's newest backup or a tested restore.

Before rollback, export any new content you need to keep. Deploy the website version that uses the existing code content, then run the following through the migration tool only after approval:

```sql
DROP TABLE public.content_publications;
DROP TABLE public.content_drafts;
```

This loses all content entered into those new tables. It does not restore uploaded media, remove an admin account or role, undo domain settings, or restore prior page versions. Existing business tables are not affected. A whole-database restore affects all records created since the snapshot and is not a substitute for this targeted rollback.

## Other gates

- Create the admin account through More → Users → Add user, not public signup. Confirm the account before assigning its admin role.
- Admin sign-in and role enforcement must be checked with a real login; unsigned and non-admin actions must fail.
- Choose and connect the admin address without changing the public primary domain. Lovable's primary-domain redirect means a second hostname on the same project does not automatically provide an independent admin site; determine the deployment/domain approach before promising admin.embeddly.in.
- Preview is private to the administrator. Publishing content exposes only approved text and media to website visitors, not drafts or student information.
- Do not run payment gateway testing or publish this work before the public/admin checks are complete and the owner approves.
