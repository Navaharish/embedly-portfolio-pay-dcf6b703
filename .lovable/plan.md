# Embeddly security remediation plan

## Approved scope and current evidence

Preserve all tables, records, row-level security, anonymous registration, hosted Razorpay pages, and KKR’s price, kit, and locations. Do not restore student sign-in or enable standard payments automatically.

The latest inspection confirms:

- All five public tables have row-level security. `registrations` has no browser-readable policies; server-only code inserts registrations and updates payments.
- `handle_new_user()` remains executable by anonymous and authenticated callers. `has_role` is already caller-bound.
- No code creates accounts and no public account page exists. Check live authentication settings before disabling new sign-ups.
- No Razorpay webhook secret or Turnstile credential is configured. The webhook already verifies Razorpay’s signature over the raw body, but matches registrations by email and amount.
- No application middleware sets the requested security headers; Privacy, Terms, Refund, and Grievance pages are absent.
- The dependency scan reports high- and moderate-severity advisories in Zod and transitive packages.

## Implementation order

Work one stage at a time. Ask one clear question and wait when information or approval is required, while continuing independent safe tasks. Request credentials only through secure configuration, never ordinary chat.

### 1. Safety tracking and dependency remediation

- Convert `roadmap.md` into a phase tracker containing implementation evidence, owner actions, tests, and residual risks.
- Before any migration, confirm a usable backup/restoration path, show the exact SQL, explain impact and rollback, and obtain approval. Without these, defer the migration and continue independent code fixes; never reset, delete, or overwrite records.
- Update each vulnerable dependency to its lowest compatible patched version, update `bun.lock`, and avoid unused packages or range-bypassing overrides. Where a declaring range excludes a fix, update the parent package compatibly.
- First check whether a patched Zod 3 release resolves the advisory. Do not migrate to Zod 4 automatically. If 4.6.6 is necessary, explain breaking changes and obtain separate approval before upgrading; preserve all validation behaviour.
- Transitive fixes: `domutils` >4.0.2 (CPU/stack exhaustion); `source-map-js` 1.2.2 (event-loop denial of service); `js-yaml` 4.3.1/4.3.2 (CPU exhaustion); `seroval` 1.6.10/1.6.11 (script/code injection); `semver` 6.3.2 (ReDoS).
- Re-run the dependency scan, typecheck, production build, and all application, registration, payment, and email tests. Record installed and patched versions plus every remaining advisory; do not claim a clean scan without evidence.

### 2. Public sign-up and database hardening

- Inspect live authentication settings and admin dependencies. Disable new public email/password account creation only if confirmed unused. Preserve existing users, admin roles, and existing authorised sign-in; delete no profiles or roles.
- After backup confirmation and migration approval, revoke unnecessary `PUBLIC`, anonymous, and authenticated execution on `handle_new_user()`, retaining the server privilege required by its existing trigger. Use transactional privilege checks; never create or edit an account for testing.
- Preserve every existing table and policy. Keep `registrations` default-deny for browsers and add no public admin endpoint or unrestricted policy.
- Add nullable evidence for privacy-notice version, registration-processing consent, course communications, optional marketing consent, and adult declaration, using server timestamps. Existing rows remain unchanged and are not misrepresented as consented.
- Add a server-only payment-review record for unmatched or ambiguous payments, with no browser policies and no automatic student attribution. Show its exact table, grants, indexes, and RLS SQL for approval.
- Add the confirmed missing `payments.user_id` index without modifying payment rows.
- Rollback: restore the previous function grant, re-enable public sign-up only if a verified dependency breaks, and remove the new index. Roll back application code before considering consent-column removal; never discard new consent evidence.

### 3. Registration, consent, and HTTP protections

- Add Cloudflare Turnstile to standard and KKR forms with accessible rendering, reset, and error states. Verify each token server-side before insertion; validate success, hostname/action, and expiry, and reject missing, reused, malformed, or failed tokens. Never store tokens or expose the private key.
- Request Turnstile’s public site key and private secret through secure configuration only when this stage begins. Until configured and tested, mark bot protection pending and do not release a half-configured form that breaks KKR.
- Display the privacy notice before either form collects personal information. Add separate controls for necessary registration processing, necessary course communications, and optional promotional/marketing communications. Marketing is unchecked, optional, and never bundled with enrolment.
- Require an affirmative “I am 18 or older” declaration and validate it server-side. Label it self-declaration, not independent age verification; collect no Aadhaar, identity document, birth date, or unnecessary sensitive information.
- Add `/privacy`, `/terms`, `/refund`, and visible Grievance Officer details, linked from the footer and forms. Ask one question at a time for the officer’s details, business address, retention periods, cancellation/refund rules, deductions, duplicate/failed-payment handling, and timelines. Do not invent terms; owner approval and Indian legal review remain required.
- Append security-header middleware without removing CSRF or error middleware: `nosniff`, strict referrer policy, production HSTS, and framing protection. Preserve editor previews with explicit preview-host handling.
- Introduce Content Security Policy in report-only mode, then enforce after verifying server rendering, fonts, Lovable Cloud, Turnstile, forms, and errors. Add no permissive CORS rule.
- Lovable has no standard backend rate limiter. Turnstile addresses bots, not all request throttling; add no ad-hoc limiter without separate approval.

### 4. Razorpay webhook preparation and payment hardening

- Keep the current hosted payment pages and do not introduce per-student orders or switch production processing.
- Preserve raw-body HMAC verification and add strict payload validation after verification. Compare integer paise exactly with the stored total rather than rounding to rupees.
- Make Pending → Paid a conditional atomic update and confirm a row changed. Retain payment-ID deduplication and payment-based email idempotency so replays cannot duplicate fulfilment or receipts.
- Match only one unambiguous pending registration by verified payment identity, normalized payer email, and exact amount. If several registrations match, select none: create a server-only manual-review record, mark no student Paid, and send no receipt or enrolment confirmation. Unmatched payments also remain manual-review items.
- Failed or uncaptured events never mark a registration Paid. Verified refunds must reference an existing payment. Never issue duplicate receipts or confirmations.
- Prepare the existing endpoint `https://embeddly.in/api/public/razorpay-webhook`. At the credential stage, use the secure secret form for `RAZORPAY_WEBHOOK_SECRET`; its Generate option will let the owner copy the same value into Razorpay Dashboard → Webhooks. Never request it in chat or place it in browser code.
- Guide the owner to configure the webhook URL and the payment captured, payment-page/link paid, and relevant refund events. Test invalid signatures before valid test events; no live payment test without approval.
- Standard payments remain paused until Razorpay visibly charges ₹4,000 and ₹3,600 after CHRISTMAS10. Website calculations cannot change a hosted-page charge.
- Keep email-plus-amount matching as chosen. Record the residual risk: different payer emails or repeated same-email/same-amount registrations may require manual reconciliation, so the original unique-order finding is not fully eliminated.
- Activate receipt delivery only after webhook verification and `notify.embeddly.in` sender verification.

### 5. Verification, release gate, and acceptance report

- Add focused tests for sign-up/function privileges, RLS preservation, adult/consent enforcement, Turnstile failure, exact paise matching, invalid signatures, duplicate/replayed events, concurrent status updates, failed payments, mismatches, and receipt idempotency.
- Browser-test both forms on desktop/mobile, keyboard access, legal links, preview framing, and response headers. Use only identifiable test rows; never modify historical students.
- Run all tests, typecheck, build, dependency scan, database linter, and security scan. Verify HTTPS and headers on the published domain and any Vercel production deployment.
- Before any production deployment, present a mandatory release gate: completed checklist, migration results, dependency results, registration/payment tests, header evidence, remaining vulnerabilities, and pending external actions. Obtain explicit approval before publishing or changing live payment processing.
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

