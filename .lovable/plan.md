# Embeddly security remediation plan

## Approved scope and current evidence

Preserve all tables, records, row-level security, anonymous registration, hosted Razorpay pages, and KKR’s price, kit, and locations. Do not restore student sign-in or enable standard payments automatically.

The latest inspection confirms all five tables have row-level security and `registrations` is server-only. `handle_new_user()` remains publicly executable; no code creates accounts, but live authentication settings need checking. No Razorpay webhook secret or Turnstile credential is configured. The webhook verifies raw-body signatures but matches by email and amount. Requested headers/legal pages are absent and dependency advisories remain.

## Implementation order

Work one stage at a time. Ask one clear question and wait when information or approval is required, while continuing independent safe tasks. Request credentials only through secure configuration, never ordinary chat.

### 1. Safety tracking and dependency remediation

- Convert `roadmap.md` into a phase tracker containing implementation evidence, owner actions, tests, and residual risks.
- Before any migration, confirm a usable backup/restoration path, show the exact SQL, explain impact and rollback, and obtain approval. Without these, defer the migration and continue independent code fixes; never reset, delete, or overwrite records.
- Use the lowest compatible patched versions and update `bun.lock`; avoid unused packages or range-bypassing overrides. Update parent packages only where their ranges exclude a fix.
- First check whether a patched Zod 3 release resolves the advisory. Do not migrate to Zod 4 automatically. If 4.6.6 is necessary, explain breaking changes and obtain separate approval before upgrading; preserve all validation behaviour.
- Transitive fixes: `domutils` >4.0.2 (CPU/stack exhaustion); `source-map-js` 1.2.2 (event-loop denial of service); `js-yaml` 4.3.1/4.3.2 (CPU exhaustion); `seroval` 1.6.10/1.6.11 (script/code injection); `semver` 6.3.2 (ReDoS).
- Re-run dependency scan, typecheck, build, and application, registration, payment, and email tests. Record versions and every remaining advisory.

### 2. Public sign-up and database hardening

- Check live authentication and admin dependencies. Disable public email/password account creation only if unused; preserve existing users, admin roles, and authorised sign-in.
- After backup confirmation and migration approval, revoke unnecessary `PUBLIC`, anonymous, and authenticated execution on `handle_new_user()`, retaining the server privilege required by its existing trigger. Use transactional privilege checks; never create or edit an account for testing.
- Preserve every existing table and policy. Keep `registrations` default-deny for browsers and add no public admin endpoint or unrestricted policy.
- Add nullable evidence for privacy-notice version, registration-processing consent, course communications, optional marketing consent, and adult declaration, using server timestamps. Existing rows remain unchanged and are not misrepresented as consented.
- Add a server-only payment-review record for unmatched or ambiguous payments, with no browser policies and no automatic student attribution. Show its exact table, grants, indexes, and RLS SQL for approval.
- Add the confirmed missing `payments.user_id` index without modifying payment rows.
- Rollback: restore function grants/sign-up settings and remove the new index. Never discard new consent evidence.

### 3. Registration, consent, and HTTP protections

- Add accessible, mobile-friendly Turnstile to both forms. Verify tokens server-side before insertion, including hostname/action and expiry; reject missing, reused, malformed, or failed tokens. Never store tokens or expose the private key.
- Request Turnstile keys securely at this stage. Keep protection pending and do not deploy until both forms pass successful and unsuccessful verification tests.
- Display the privacy notice before collecting personal information. Separately record necessary registration processing, necessary course communications, and optional marketing preferences with exact notice versions and server timestamps. Marketing is optional and unchecked. Collect no IP address, device fingerprint, or extra personal information; consent withdrawal receives Indian legal review.
- Require an affirmative “I am 18 or older” declaration and validate it server-side. Label it self-declaration, not independent age verification; collect no Aadhaar, identity document, birth date, or unnecessary sensitive information.
- Add linked `/privacy`, `/terms`, `/refund`, and Grievance Officer pages. Ask separately for real contacts, address, retention, cancellation/refund rules, deductions, and timelines. Never invent terms; owner and Indian legal review remain required.
- Append `nosniff`, strict referrer, production HSTS, and framing headers without removing CSRF/error middleware or breaking editor previews.
- Test Content Security Policy in report-only mode, then enforce after browser verification. Add no permissive CORS rule.
- Turnstile is not complete rate limiting. Investigate Cloudflare, hosting-provider, and supported server-side options; present the recommendation, verified costs/limitations, and residual risk. Obtain approval before adding a service or ad-hoc limiter. Lovable has no standard backend rate limiter.

### 4. Razorpay webhook preparation and payment hardening

- Keep hosted payment pages; no dynamic orders or production switch without separate approval.
- Preserve raw-body HMAC verification and add strict payload validation after verification. Compare integer paise exactly with the stored total rather than rounding to rupees.
- Make Pending → Paid a conditional atomic update and confirm a row changed. Retain payment-ID deduplication and payment-based email idempotency so replays cannot duplicate fulfilment or receipts.
- Match only one unambiguous pending registration by verified payment identity, normalized payer email, and exact amount. If several registrations match, select none: create a server-only manual-review record, mark no student Paid, and send no receipt or enrolment confirmation. Unmatched payments also remain manual-review items.
- Failed or uncaptured events never mark a registration Paid. Verified refunds must reference an existing payment. Never issue duplicate receipts or confirmations.
- Prepare `https://embeddly.in/api/public/razorpay-webhook`. Request `RAZORPAY_WEBHOOK_SECRET` through the secure form; its Generate option lets the owner copy it into Razorpay Dashboard → Webhooks. Never request it in chat or browser code.
- Before changes, verify current official Razorpay event names, payload schemas, signature rules, ordering, and retries for the actual product ([Payment Pages](https://razorpay.com/docs/payments/payment-pages/subscribe-to-webhooks), [all events](https://razorpay.com/docs/webhooks/all)). Handle captured payments, applicable Payment Link paid events, `refund.processed`, failures, duplicates, and out-of-order delivery; do not assume `payment_page.paid` exists. Test invalid signatures first; no live payment test without approval.
- Before modifying or activating payment configuration, ask the owner to reconfirm current prices and promotions; do not assume ₹4,000/₹3,600 remains valid. Standard payments stay paused until the reconfirmed amounts are visible on Razorpay. Website calculations cannot change a hosted-page charge.
- Record the residual static-link risk: different payer emails or repeated identical registrations require manual reconciliation; the unique-order finding is not fully eliminated.
- Activate receipt delivery only after webhook verification and `notify.embeddly.in` sender verification.

### 5. Verification, release gate, and acceptance report

- Test sign-up/function privileges, RLS, age/consent, Turnstile success/failure, exact amounts, signatures, duplicates/replays, concurrency, failures, mismatches, refunds, and receipt idempotency.
- Browser-test forms, keyboard/mobile access, legal links, preview framing, and headers. Use identifiable test rows; never modify historical students.
- Run all tests, typecheck, build, dependency/database/security scans, and HTTPS/header checks on production hosts.
- Before any production deployment, present a mandatory release gate: completed checklist, migration results, dependency results, registration/payment tests, header evidence, remaining vulnerabilities, and pending external actions. Obtain explicit approval before publishing or changing live payment processing.
- Report original/final status, files, migrations, configuration, actual results, remaining vulnerabilities, owner/provider actions, and production recommendation using the audit’s evidence statuses.
- Claim no penetration test, legal certification, 100% security, DNSSEC, WAF, backup, or 180-day log retention without evidence.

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

