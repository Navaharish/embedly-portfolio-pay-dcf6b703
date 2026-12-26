# Embeddly security remediation and compliance-readiness plan

## Goal and confirmed baseline

Harden the existing TanStack Start website and Lovable Cloud data flow without deleting records, restoring sign-in, changing the selected Razorpay hosted-page workflow, or altering KKR’s price, kit, or locations.

Today’s inspection confirms:

- All five public tables have row-level security enabled. `registrations` has no browser-readable policies; registration writes and payment updates use server-only access.
- `public.handle_new_user()` is still executable by anonymous and authenticated callers. `has_role` is already restricted to the authenticated caller.
- Both forms have server-side Zod validation, but neither has Cloudflare Turnstile, age confirmation, or stored consent evidence. Standard checkout remains paused because the hosted Razorpay amount does not match the current prices.
- The webhook verifies Razorpay’s signature over the raw request body and checks captured status, but no Razorpay webhook secret is configured. Matching still uses email plus amount.
- No application middleware currently sets the requested security headers. No Privacy, Terms, Refund, or Grievance page exists.
- The production dependency scan reports high- and moderate-severity advisories affecting Zod and transitive packages. No Razorpay or Turnstile credentials are stored in the project secret store.

## Decisions already made

- Keep the current Razorpay payment pages; do not introduce per-student Razorpay orders.
- Add Cloudflare Turnstile to both standard and KKR registration forms.
- Permit enrolment only for students aged 18 or above; do not add a parental-consent flow.
- Keep standard enrolment payments paused until Razorpay visibly charges ₹4,000 and ₹3,600 after CHRISTMAS10.
- Preserve anonymous registration and server-only access to student records.

## Implementation order

### 1. Establish the safety tracker and rollback points

- Turn `roadmap.md` into a phase-by-phase remediation tracker with implementation, owner action, test evidence, and remaining risk.
- Record affected files and configuration before each phase. Make no destructive data change and do not reset the database.
- Before the first database migration, confirm that the owner has a current backup/restoration path. If that cannot be evidenced, leave the migration unapplied and continue independent code fixes.
- Keep all work in preview until its checks pass; do not publish legal wording or enable payments automatically.

### 2. Update vulnerable dependencies safely

- Apply the lowest compatible fixes reported by the lockfile scan, including Zod 4.6.6, and update vulnerable transitive copies only within the ranges that declare them.
- Do not add unused packages or bypass dependency ranges with overrides. Where a parent package excludes a fixed version, move that parent to the lowest compatible release.
- Adjust schemas for any Zod 4 compatibility differences without weakening validation.
- Re-run the dependency scan, typecheck, production build, and all tests. Leave any unfixable advisory explicitly open rather than claiming a clean result.

### 3. Apply the non-destructive database hardening migration

After backup confirmation and migration approval:

- Revoke unnecessary `PUBLIC`, anonymous, and authenticated execution on `handle_new_user()`, while retaining the server-side privilege required by the existing account trigger. Use transactional privilege checks; do not create, edit, or delete an account to test it.
- Add nullable consent evidence to `registrations`: consent notice version, server-recorded consent time, and adult-confirmation time. Existing rows remain unchanged and historical rows are not misrepresented as consented.
- Add the missing `payments.user_id` lookup index confirmed by the live index inspection; do not change or delete payment rows.
- Keep `registrations` default-deny for browsers. Do not add a public admin endpoint, unrestricted policy, or replacement sign-in system.
- Rollback: restore the previous function grant and remove the new index. Roll back the application before removing consent columns; never drop evidence after new submissions have used it.

### 4. Add application-wide HTTP protections

- Append security-header middleware without removing the existing CSRF or error middleware.
- Add `X-Content-Type-Options: nosniff`, a strict referrer policy, production HSTS, and frame restrictions.
- Preserve the Lovable editor preview: apply deny-framing rules to public production hosts, while using an explicit preview-host allow rule rather than disabling protection globally.
- Introduce Content Security Policy in report-only mode first, allowing only required application, font, Lovable Cloud, and Cloudflare resources. Verify server-rendered pages, registration, chatbot, email preview restrictions, and error responses before enforcing it; avoid `unsafe-eval`.
- Retain existing output escaping, CSRF protection, server validation, generic user-facing errors, and secret-free logs. Add no permissive CORS rule.

### 5. Protect both registrations with Cloudflare Turnstile

- Add an accessible, explicitly rendered Turnstile control to standard and KKR forms, with reset/error handling and no duplicate rendering.
- Verify each single-use token on the server with Cloudflare before any database insert. Validate the response, expected hostname/action, and expiry; reject missing, reused, malformed, or failed tokens. Never trust browser-only validation or store the token.
- Request the public site key and private secret through the appropriate secure configuration flow only at this stage. Do not place the secret in browser code or chat.
- Until keys are supplied, keep this item open and do not claim bot protection is active. Existing KKR behaviour must not be silently broken by a half-configured release.
- Lovable has no standard backend rate-limiting primitive. Turnstile addresses automated abuse but is not a complete request-rate limiter; do not add an ad-hoc limiter unless separately approved.

### 6. Add consent, age gates, and legal-page structure

- Add separate, unchecked confirmations to both forms: “I am 18 or older” and consent to use submitted information for registration and programme communication. Keep plan review separate and do not bundle marketing consent.
- Validate both confirmations again on the server and save server-generated consent evidence. Do not collect date of birth or identity documents merely to enforce this rule; self-attestation is not independent age verification.
- Create `/privacy`, `/terms`, and `/refund`, plus a visible Grievance Officer section/page. Link them in the footer and beside the relevant form consent.
- Privacy content will cover collected fields, purposes, Lovable Cloud, Razorpay, Cloudflare, email delivery, retention, security, correction/deletion/withdrawal requests, and grievance contact. Rights requests will use the verified business contact and offline identity checks; no anonymous request may directly reveal or delete a student record.
- Ask one stage-specific question at a time for the Grievance Officer’s name/designation/contact, business address, retention periods, refund eligibility, cancellation windows, deductions, duplicate/failed payments, and refund timelines. Never invent these terms.
- Treat the generated pages as drafts requiring owner approval and qualified Indian legal review. Technical publication is not legal certification.

### 7. Harden payment confirmation without changing the chosen payment page

- Preserve raw-body HMAC verification and server-only status changes; add strict payload validation after signature verification.
- Compare Razorpay’s integer paise amount exactly with the stored registration total, rather than rounding to rupees.
- Make Pending → Paid a conditional atomic update and verify that it changed a row. Keep payment-ID deduplication and payment-based email idempotency so replays cannot create duplicate fulfilment or receipts.
- Failed or uncaptured events never mark a registration Paid. Refund handling must require a verified event tied to an existing payment; ambiguous or unmatched events remain manually reviewable without exposing student data.
- Retain email-plus-amount matching because the owner selected hosted pages. Clearly record the residual risk: a different payer email or two same-email/same-amount registrations can require manual reconciliation. SEC-02 therefore cannot be marked fully eliminated without a registration reference returned by Razorpay.
- Keep standard payment disabled until the owner verifies the hosted page at ₹4,000 and the CHRISTMAS10 flow at ₹3,600. Website calculations alone cannot change a hosted Razorpay charge.
- At the external-action stage, request the webhook secret securely and give the Razorpay Dashboard webhook URL and required events. Activate confirmation email only after the sender domain and webhook are verified. No live payment test without owner approval.

### 8. Verify infrastructure and document external limits

- Verify HTTPS redirection, certificate presentation, headers, and behaviour on both the published domain and any Vercel production deployment.
- Inspect available monitoring and error logs without logging student details, payment secrets, or tokens.
- Do not claim DNSSEC, Cloudflare WAF, database backup/restore, or CERT-In 180-day log retention without provider evidence. Prepare an incident-contact and evidence checklist, but leave provider-controlled retention and time-synchronisation assurance open where unavailable.
- An independent penetration test, legal opinion, and any CA/tax advice remain external professional work.

### 9. Test and issue the final acceptance report

- Add focused regression tests for adult/consent enforcement, Turnstile fail-closed behaviour, exact paise matching, invalid signatures, duplicate/replayed events, concurrent Pending → Paid updates, failed payments, amount/email mismatches, and receipt idempotency.
- Browser-test both forms on desktop and mobile, keyboard access, legal links, preview framing, and enforced headers. Use safe test data and remove only test rows created for that check; never alter historical students.
- Re-run all existing tests, typecheck, build, dependency scan, database linter, and security scan. Do not call the result a penetration test or compliance certification.
- Deliver the requested report with original/final finding status, modified files, migrations, configuration, actual test results, remaining risks, owner/provider actions, legal-review items, and a production recommendation. Use the report’s prescribed evidence statuses and no fabricated security score.

## External dependency and limitation register

| Item | Category | Required action and production effect |
|---|---|---|
| Code hardening, consent fields, headers, tests | A — Lovable can fix | Implement and verify in preview; database portion waits for backup/approval. |
| Turnstile activation | B/C — implementation plus provider setup | Owner creates Cloudflare Turnstile keys and supplies them securely; bot protection stays unverified until then. |
| Database migration | B — approval required | Confirm backup and approve the non-destructive migration before it runs. |
| Legal and refund wording | B/D — owner facts and lawyer review | Owner supplies real terms and grievance details; lawyer reviews before publication. |
| Razorpay ₹4,000/₹3,600 setup | C — Razorpay Dashboard | Owner verifies both charges. Standard payments remain paused until then. |
| Webhook and receipt delivery | C — Razorpay/email provider settings | Configure webhook secret/events and verify `notify.embeddly.in`; no automatic Paid/email claim before evidence. |
| Hosted-page payment matching | C/residual design limit | Manual reconciliation remains necessary for ambiguous payments under static links. |
| DNSSEC, WAF, backups, 180-day logs | C/E — provider evidence or settings | Owner/provider must supply configuration or evidence; not independently verifiable here. |
| Penetration test and legal compliance sign-off | D — external professionals | Independent specialists must perform these; Lovable cannot certify them. |

## Acceptance boundary

The work is complete only when every Lovable-controlled fix has passing evidence and every unresolved item appears in the register with an owner, exact action, blocker status, and proof required. Standard payments stay paused, and no “100% secure” or legal-compliance claim will be made.
