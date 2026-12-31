<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Define website colours through semantic tokens in `src/styles.css`, and use shared Button variants for calls to action; this keeps the visual system consistent across all pages.
- Keep the reusable trainer profile in a shared component used by Home and Training Program; this keeps credentials and profile navigation identical in both places.
- Derive sitemap URLs from the router using required staticData.sitemap decisions; exclude private subtrees and omit lastmod without authoritative page-specific timestamps so discovery stays accurate as routes change.
- Keep scroll navigation in a shared component using IntersectionObserver and an accessible modal, with CSS-sized rings; this avoids scroll polling and preserves keyboard focus and mobile sizing.
- Use Vercel's Nitro preset only in Vercel builds and retain Lovable Cloud for authentication and profile storage; this supports the user's hosting-only move without duplicating accounts or breaking the preview.
- Use Lovable-managed app email with React Email templates in `src/lib/email-templates` and fixed server-side triggers; this keeps delivery, retries, suppression, and unsubscribe handling managed without queues or email tables.
- Bind database role checks to the authenticated caller and deny anonymous execution; this preserves self/admin policies without exposing other accounts' roles. Keep database regression fixtures transactional so security checks leave no account changes.
- Apply security headers through the shared server response path and keep recognised preview hosts frameable; this protects public pages without breaking the editor or duplicating response logic.

- Keep cohort descriptions and media assignments in a typed client-safe module and journey interactions in reusable components; this lets future cohorts reuse the presentation without changing business workflows.

- Keep editable content drafts separate from public publications; require the verified designated admin email and database admin role for content writes so public reads cannot expose drafts.

- Read editable content through the shared site-content provider fed by the root loader, with the code content as fallback; keep admin uploads in private storage, written and previewed with the administrator's own session under storage policies that require the admin role and designated email, and let the public media route serve only files the published content references. This keeps drafts private, re-checks access on every upload and keeps the site working when no content is published.
- Keep administrative payment reads in authenticated server functions that verify the designated confirmed email and caller's admin role before using the privileged client; this permits read-only registration reporting without widening student data policies.
