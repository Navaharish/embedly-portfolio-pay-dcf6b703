# Embeddly security remediation plan

## Approved scope and current evidence

Proceed with the five approved workstreams while preserving all tables, records, secure row-level security, anonymous course registration, the current Razorpay hosted-page workflow, and KKR’s existing price, kit, and locations. Do not restore student sign-in or enable standard payments automatically.

The latest inspection confirms:

- All five public tables have row-level security. `registrations` has no browser-readable policies; server-only code inserts registrations and updates payments.
- `handle_new_user()` remains executable by anonymous and authenticated callers. `has_role` is already caller-bound.
- No current application route or server function calls account creation. Existing role policies read existing accounts; there is no public account page. Live authentication settings still need checking before disabling new sign-ups.
- No Razorpay webhook secret or Turnstile credential is configured. The webhook already verifies Razorpay’s signature over the raw body, but matches registrations by email and amount.
- Both forms have server-side validation but lack Turnstile, adult confirmation, and stored consent evidence.
- No application middleware sets the requested security headers; Privacy, Terms, Refund, and Grievance pages are absent.
- The dependency scan reports high- and moderate-severity advisories in Zod and transitive packages.

## Implementation order

### 1. Safety tracking and dependency remediation

- Convert `roadmap.md` into a phase tracker containing implementation evidence, owner actions, tests, and residual risks.
- Before any migration, confirm a current backup/restoration path. Without evidence, defer the migration and continue independent code fixes; never reset or delete data.
- Update each vulnerable dependency to its lowest compatible patched version, update `bun.lock`, and avoid unused packages or range-bypassing overrides. Where a declaring range excludes a fix, update the parent package compatibly.
- Direct Zod: 3.25.76 → 4.6.6; adjust schemas for compatibility without weakening validation.
- Transitive fixes: `domutils` >4.0.2 (excessive CPU, quadratic work, stack exhaustion in email rendering); `source-map-js` 1.2.2 (event-loop denial of service); `js-yaml` 4.3.1/4.3.2 (quadratic parsing and merge-key CPU exhaustion); `seroval` 1.6.10/1.6.11 (RegExp script injection and typed-array code injection); `semver` 6.3.2 (range-parsing ReDoS).
- Re-run the dependency scan, typecheck, production build, and all application, registration, payment, and email tests. Record installed and patched versions plus every remaining advisory; do not claim a clean scan without evidence.

### 2. Public sign-up and database hardening

- Inspect live authentication settings and admin/account dependencies. Since no current code creates accounts, disable new public email/password account creation if the live configuration confirms it is unused. Preserve existing users, admin roles, and the ability of existing authorised accounts to authenticate; do not delete profiles or roles.
- After backup confirmation and migration approval, revoke unnecessary `PUBLIC`, anonymous, and authenticated execution on `handle_new_user()`, retaining the server privilege required by its existing trigger. Use transactional privilege checks; never create or edit an account for testing.
- Preserve every existing table and policy. Keep `registrations` default-deny for browsers and add no public admin endpoint or unrestricted policy.
- Add nullable consent fields to `registrations`: notice version, server-recorded consent time, and adult-confirmation time. Existing rows remain unchanged and are not misrepresented as consented.
- Add the confirmed missing `payments.user_id` index without modifying payment rows.
- Rollback: restore the previous function grant, re-enable public sign-up only if a verified dependency breaks, and remove the new index. Roll back application code before considering consent-column removal; never discard new consent evidence.

### 3. Registration, consent, and HTTP protections

- Add Cloudflare Turnstile to standard and KKR forms with accessible rendering, reset, and error states. Verify each token server-side before insertion; validate success, hostname/action, and expiry, and reject missing, reused, malformed, or failed tokens. Never store tokens or expose the private key.
- Request Turnstile’s public site key and private secret through secure configuration only when this stage begins. Until configured and tested, mark bot protection pending and do not release a half-configured form that breaks KKR.
- Add separate unchecked “I am 18 or older” and registration-communication consent confirmations to both forms. Validate them server-side and save server-generated evidence; collect no birth date or identity document. Keep plan review and marketing consent separate.
- Add `/privacy`, `/terms`, `/refund`, and visible Grievance Officer details, linked from the footer and forms. Ask one question at a time for the officer’s details, business address, retention periods, cancellation/refund rules, deductions, duplicate/failed-payment handling, and timelines. Do not invent terms; owner approval and Indian legal review remain required.
- Append security-header middleware without removing CSRF or error middleware: `nosniff`, strict referrer policy, production HSTS, and framing protection. Preserve editor previews with explicit preview-host handling.
- Introduce Content Security Policy in report-only mode, then enforce after verifying server rendering, fonts, Lovable Cloud, Turnstile, forms, and errors. Add no permissive CORS rule.
- Lovable has no standard backend rate limiter. Turnstile addresses bots, not all request throttling; add no ad-hoc limiter without separate approval.

### 4. Razorpay webhook preparation and payment hardening

- Keep the current hosted payment pages and do not introduce per-student orders or switch production processing.
- Preserve raw-body HMAC verification and add strict payload validation after verification. Compare integer paise exactly with the stored total rather than rounding to rupees.
- Make Pending → Paid a conditional atomic update and confirm a row changed. Retain payment-ID deduplication and payment-based email idempotency so replays cannot duplicate fulfilment or receipts.
- Failed or uncaptured events never mark a registration Paid. Verified refunds must reference an existing payment; ambiguous/unmatched events remain manually reviewable without exposing student data.
- Prepare the existing endpoint `https://embeddly.in/api/public/razorpay-webhook`. At the credential stage, use the secure secret form for `RAZORPAY_WEBHOOK_SECRET`; its Generate option will let the owner copy the same value into Razorpay Dashboard → Webhooks. Never request it in chat or place it in browser code.
- Guide the owner to configure the webhook URL and the payment captured, payment-page/link paid, and relevant refund events. Test invalid signatures before valid test events; no live payment test without approval.
- Standard payments remain paused until Razorpay visibly charges ₹4,000 and ₹3,600 after CHRISTMAS10. Website calculations cannot change a hosted-page charge.
- Keep email-plus-amount matching as chosen. Record the residual risk: different payer emails or repeated same-email/same-amount registrations may require manual reconciliation, so the original unique-order finding is not fully eliminated.
- Activate receipt delivery only after webhook verification and `notify.embeddly.in` sender verification.

### 5. Verification and acceptance report

- Add focused tests for sign-up/function privileges, RLS preservation, adult/consent enforcement, Turnstile failure, exact paise matching, invalid signatures, duplicate/replayed events, concurrent status updates, failed payments, mismatches, and receipt idempotency.
- Browser-test both forms on desktop/mobile, keyboard access, legal links, preview framing, and response headers. Use only identifiable test rows; never modify historical students.
- Run all tests, typecheck, build, dependency scan, database linter, and security scan. Verify HTTPS and headers on the published domain and any Vercel production deployment.
- Report original/final status, files, migrations, configuration, actual results, remaining vulnerabilities, owner/provider actions, and production recommendation using the audit’s evidence statuses.
- Do not claim penetration testing, legal certification, 100% security, DNSSEC, WAF, backups, or CERT-In 180-day retention without independent/provider evidence.

## External dependency register

| Item | Category | Required action / blocker |
|---|---|---|
| Code, dependency, header, consent, and test fixes | A — Lovable can fix | Implement in preview; database/config portions wait for the stated approval. |
| Disable public sign-up | B — approved, verification required | Check live authentication dependencies first; preserve existing accounts. |
| Database migration | B — backup/approval required | Confirm restoration path and approve the non-destructive SQL before execution. |
| Turnstile | B/C — Cloudflare setup | Owner creates and securely supplies site/secret keys; protection stays pending until tested. |
| Razorpay webhook | C — Razorpay Dashboard | Owner enters the generated secret and events in Dashboard; no activation claim before evidence. |
| ₹4,000 and CHRISTMAS10 ₹3,600 | C — Razorpay Dashboard | Owner configures/verifies both charges; standard payments remain paused. |
| Receipt sender | C — email domain settings | Verify `notify.embeddly.in` before live receipt claims. |
| Legal/refund/grievance content | B/D — owner and lawyer | Owner supplies real terms; qualified lawyer reviews before publication. |
| Static-link payment ambiguity | Residual design limit | Manual reconciliation remains necessary for ambiguous payments. |
| DNSSEC, WAF, backups, 180-day logs | C/E — provider evidence | External configuration/evidence is required; not independently verifiable here. |
| Penetration test and compliance sign-off | D — external professionals | Independent specialists must perform and certify their own work. |

Completion requires passing evidence for every Lovable-controlled fix and an explicit owner, action, blocker, and proof requirement for every unresolved item.
