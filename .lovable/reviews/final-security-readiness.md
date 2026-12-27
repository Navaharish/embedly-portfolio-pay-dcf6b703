# Embeddly — Final Security Verification and Production Readiness

Audit date: 27 December 2026 (UTC). Recommendation: **DO NOT APPROVE PRODUCTION PAYMENTS OR RELEASE YET.**

This report covers the uploaded final-verification checklist and the current project. No production deployment, payment activation, real transaction, refund API call, schema change, or student-record write was performed during this audit. Only compatible dependency updates and audit documentation were changed. Tests used invented fixtures and in-memory stores. Live checks used table counts, metadata, HEAD requests and rejected tokens, not student information.

## Status definitions

- **PASSED**: the stated scope was exercised and evidence is listed.
- **FAILED**: a requirement is currently unmet or a configured integration is failing.
- **PENDING**: a decision or external action is needed.
- **NOT VERIFIED**: the available checks did not establish the result.

A passing scan is not proof of complete security or Indian legal compliance. Simulated payment/Turnstile tests are not live end-to-end verification.

## 1. Executive results

| Requirement | Status | Evidence / limitation |
|---|---|---|
| Fresh basic security scan | PASSED | Completed during this audit; no findings reported. |
| Fresh deep code-security scan | PASSED | Completed 08:50:36 UTC, agent_security_v2 complete, zero findings. It scanned the saved code before dependency updates. |
| Independent review of this audit's updates | PASSED | Review reports clean, zero findings; covers dependency manifest changes and tracker. |
| Fresh production and all-dependency scans | PASSED | Production scan plus `bun audit --json`; repeated after updates. |
| All dependency vulnerabilities resolved | FAILED | Eight unique advisories remain: six production domutils advisories, two development-tool advisories. |
| Compatible dependency fixes | PASSED | Updated packages, re-scanned lockfile, 93 tests and production build passed. No new override was added. |
| Rate-limiting implementation | FAILED | No application-level limiter exists; owner explicitly chose audit/document gaps only for this request. Turnstile is not rate limiting. |
| Live RLS and permission inspection | PASSED | All nine public tables have RLS; original nine policies remain; four server-only tables have no browser-role privileges. |
| Anonymous student-record privacy | PASSED | Count-only Data API probes expose zero rows in the five original tables; server-only tables return 401. |
| Signed-in cross-user and admin runtime access | NOT VERIFIED | Policies inspected, but no admin/student session or real-account fixture was used. |
| Trainer portal restrictions | NOT VERIFIED | `/trainer` is a public biography, not a trainer portal; no private trainer workflow exists to exercise. |
| Input validation | PASSED | Strict client/server schemas and existing invalid-input tests; real complaint/refund endpoints reject fake verification tokens. This is not exhaustive injection fuzzing. |
| Frontend secret exposure | PASSED | All 37 generated client files checked against four configured backend secret values; zero matches, no values printed. |
| Signature, duplicate and amount handling | PASSED | Isolated signed-payment regressions and real unsigned endpoint rejection, described below. |
| Genuine solved Turnstile flow | NOT VERIFIED | Browser success callback was explicitly simulated. Latest preview log still shows Cloudflare 110200. |
| Preview-domain Turnstile configuration | FAILED | 110200 recorded immediately before this request; owner must authorise the actual preview hostname in Cloudflare. |
| Security headers | PASSED | Real local responses contain nosniff/referrer/permissions/report-only CSP; public-host HSTS/framing logic covered by tests. |
| Enforced CSP | FAILED | CSP is deliberately report-only, not an enforced blocking policy. |
| Full automated regressions | PASSED | 93 individual tests across 13 test files, not 93 suites. |
| Type checks | PASSED | Latest platform build-errors entry after dependency changes says build OK; independent review confirms typecheck passed. |
| Production build | PASSED | `bun run build` exited 0, generated client and server output. No deployment followed. |
| Production-host browser verification | NOT VERIFIED | Read-only requests from this environment returned 403 on `/enrol`, `/privacy`, `/terms`, `/refund`; this does not establish the app's public behaviour. |
| Live payment/receipt delivery | NOT VERIFIED | No real/Test Mode transaction performed, per owner's simulated-only choice. |
| Email domain readiness | FAILED | Fresh `notify.embeddly.in` check: Needs attention, DNS no longer passes, setup unfinished. |
| Legal publication approval | PENDING | All three policy pages remain unapproved and preview-only by application logic. |
| Backup restoration capability | NOT VERIFIED | Last owner-reported snapshot: 26 December 2026, 16:47:19 UTC; no restore or independent backup inspection performed. |

## 2. Compatible fixes completed during this audit

| Package / chain | Previous lockfile version | Current version | Scope |
|---|---:|---:|---|
| vite | 8.1.5 | 8.1.7 | Development/build tool; removes reported development-server advisories, including critical RCE advisory. |
| vitest / @vitest/mocker | 4.1.11 | 4.1.12 | Development testing; resolves manual-mock security advisories. |
| typescript-eslint | 8.65.0 | 8.77.0 | Development linting; moves the vulnerable minimatch 10 dependency chain onto a patched 11.x chain. |
| brace-expansion (1.x copy) | 1.1.16 | 1.1.22 | Development linting dependency; patched recursion/amplification issues. |
| cross-spawn | 7.0.6 | 7.1.2 | Development linting dependency; patched Windows command/argument injection issues. |
| launch-editor | 2.14.1 | 2.14.2 | Development tooling; patched editor-launch issues. |
| shell-quote | 1.10.0 | 1.12.0 | Development tooling; patched command-injection issue. |
| ws | 8.21.1 | 8.23.4 | Development event bus/test tooling; patched memory-exhaustion advisory. |
| nanoid | 3.3.16 | 3.3.20 | Build-time PostCSS dependency; patched generator-loop advisory. |

Existing rolldown/entities overrides were left unchanged. No new forced override, resolutions entry, or unused dependency was added. Package-manager output confirms updates remain within declaring ranges, except the explicit compatible Vite/Vitest version pins and same-major typescript-eslint update. Registry metadata was checked for remaining parent-package fixes.

## 3. Remaining dependency vulnerabilities and practical risk

### Production: domutils 3.2.2

Two distinct production paths retain the same vulnerable library:

```text
@react-email/render 2.3.1
  -> html-to-text 10.0.1 -> htmlparser2 10.1.0 -> domutils 3.2.2
@react-email/components 1.0.12
  -> @react-email/render 2.0.6
     -> html-to-text 9.0.5 -> htmlparser2 8.0.2 -> domutils 3.2.2
```

Six unique advisories remain: two High and four Moderate. The production scan reports twelve rows because each advisory appears through two parent packages; these are not twelve distinct advisories. Fixed domutils must be above 4.0.2 (4.1.0 or newer).

Compatible recursive update was attempted and did not change these copies: both parsers require domutils 3.x. Current registry versions of html-to-text and the components package still retain the old chain; the newer render 2.3.2 also depends on html-to-text 10.0.1 and does not remove this exposure. Do not force domutils 4 into those ranges.

Practical risk: excessive CPU/stack/memory use when vulnerable parsing functions process adversarially nested markup. The app renders fixed React Email templates; student fields are bounded and interpolated as React text, not arbitrary raw HTML, and the email-preview endpoint requires its backend credential. That reduces direct reachability but does not eliminate the installed-library risk. Keep email templates fixed, avoid untrusted raw HTML/feed parsing, retain input limits, and re-check upstream fixes before release. A separate replacement of the rendering/text-conversion chain needs compatibility work and approval.

### Development: esbuild 0.18.20 — Moderate

```text
drizzle-kit 0.31.11 -> @esbuild-kit/esm-loader 2.6.5
  -> @esbuild-kit/core-utils 3.3.2 -> esbuild ~0.18.20
```

GHSA-67mh-4wv8-2f99: cross-origin requests can read the vulnerable development server. Fixed release: 0.25.0+. This copy is confined to the migration-tool chain, not the published app runtime. Current drizzle-kit registry version retains the legacy loader. Compatible recursive update cannot cross its pinned minor range. Mitigation: do not expose that development server or run migration tools on untrusted inputs; replace the upstream loader only through a separately validated toolchain change.

### Development: parse5 7.3.0 — High

```text
jsdom 20.0.3 -> parse5 ^7.1.1 -> parse5 7.3.0
```

GHSA-wp8c-jm64-5g84: denial of service from incorrect low-surrogate pairing. Fixed: 8.1.1+. jsdom is a development test dependency; current project's range cannot accept the fixed parse5 major. Latest jsdom registry version 31.3.0 admits the fixed line, but that is a substantial test-environment major upgrade, not a verified compatible fix. Mitigation: use trusted test markup and keep test tooling off the public network. A major jsdom upgrade should be evaluated separately rather than forced.

The exact remaining advisory titles, severity and source links are in Appendix A. Newly resolved advisories are listed in Appendix B. No remaining dependency advisory was ignored or marked fixed without a patched lockfile.

## 4. Rate-limiting status and endpoint inventory

The owner answered **Audit and document gaps**. No custom limiter, external service, schema, IP storage or device fingerprint was introduced. Lovable Cloud has no standard application rate-limiting primitive for this implementation. Stateless instance-local counters would not reliably enforce a distributed limit. This audit does not claim Turnstile substitutes for request throttling.

| Entry point | Status | Existing alternative protections | Residual risk |
|---|---|---|---|
| `/enrol` -> createRegistration | FAILED: no app limiter | Strict schema; required consents/18+; server-side Turnstile; checkout pause before insertion | Repeated requests consume verification/compute; once enabled, valid-token human spam can create registrations. |
| `/KKR` | PASSED for retirement | Redirects home; old registration function removed | No KKR write handler to rate-limit. Do not restore it merely because the uploaded checklist names it. |
| Complaint -> createComplaint | FAILED: no app limiter | Strict bounded schema; server-side Turnstile; server-only storage | Human/solver spam, storage growth and owner-notification volume. |
| Refund -> createRefundRequest | FAILED: no app limiter | Same verification/storage protections; request does not issue a refund | Spam, duplicate requests and processing burden. |
| Authentication | NOT VERIFIED for provider throttling | Public sign-up disabled, anonymous users off; no app sign-in screen | Provider throttling settings not inspected; existing accounts still exist. |
| Admin endpoints/workflows | NOT VERIFIED | No app admin page; management occurs in Lovable Cloud; role policies are caller-bound | Workspace access and manual management practices not exercised. |
| `/api/public/razorpay-webhook` | FAILED: no app limiter | Raw-body HMAC signature; payload validation; duplicate/review logic | Unauthenticated traffic can consume body-read/signature-verification resources; valid retry traffic must not be accidentally blocked. |
| `/lovable/email/transactional/preview` | FAILED: no app limiter | Backend bearer credential, fixed template registry | Repeated credentialed traffic can consume rendering resources. |
| getLegalPageAccess | FAILED: no app limiter | Schema; returns visibility booleans only, no private data | Low-sensitivity compute abuse. |

Server functions use TanStack's generated RPC addresses, not separate guessed public URLs for each form. CSRF middleware is configured for server functions; forged-origin behaviour was not separately exercised and is NOT VERIFIED. Hosting-wide traffic controls were not inspected. Future remediation: evaluate supported hosting/Cloudflare perimeter limits for the real host and generated RPC paths, with costs, rule scope, webhook retry exceptions and owner approval before installation. Do not blindly throttle verified payment retries.

## 5. Database privacy and existing records

Live read-only inspection established:

- All nine public tables have RLS enabled.
- Original nine policies: profiles own insert/select/update and admin select; payments own/admin select; enrollments own/admin select; user_roles own select.
- `registrations` has no client policies: even though old client grants exist, RLS denies all client rows. Grants alone are not proof of exposure.
- `grievances`, `refund_requests`, `request_audit_log`, `payment_reviews`: no client policies, no anon/authenticated CRUD privileges, full service-role CRUD access. Sixteen permission checks returned true.
- `has_role` is not callable by anon and only returns a role when its requested user ID equals the authenticated caller. Its signed-in security-definer linter flag is expected because existing own/admin policies need it; revoking that access would break those policies.
- `handle_new_user()` is not directly executable by either client role.
- Payment-review payment ID and refund-event reference have unique constraints.

Anonymous probes used HEAD requests with exact counts: original tables exposed zero rows; server-only tables returned 401; anonymous has_role RPC returned 401. Public auth settings showed disable_signup=true and anonymous_users=false.

Counts before and after this audit: registrations 9, profiles 2, payments 0, enrollments 0, user_roles 0, grievances 0, refund_requests 0. No audit performed a write. Counts are not a per-row integrity hash; this audit deliberately did not read student records to compute one. Earlier migration-review documents record the historical original-column fingerprint verification.

Database linter: five informational 'RLS enabled, no policy' entries are intentional server-only/client-denied storage. One warning is the caller-bound has_role function described above. Performance findings remain outside this no-schema-change scope: nine RLS initialization-plan notices and three unindexed foreign-key notices. None were 'fixed' by weakening access.

Signed-in cross-user access, backend workspace membership, admin status updates and trainer-private access were not exercised. There is no current application admin/trainer portal and no public sign-in flow; this is not evidence that a hypothetical portal passed authentication tests.

## 6. Regression and security evidence

Automated command: `bun run test --maxWorkers=2` — **93 tests passed, 13 files** after all updates. Production command: `bun run build` — exit 0 after all updates. Platform typecheck/build entry: 08:51:03 UTC, build OK. Independent review: clean, zero findings.

Tests cover strict payment payloads, raw-body HMAC and incorrect signatures, missing secret, ₹3,800 matching, ignored unsupported events, duplicate/concurrent deliveries, ambiguous rows, legacy ₹4,000/₹3,600 mismatch review, fractional-paise mismatch, missing email, review persistence retry, refund-event review-only behaviour, receipt idempotency and temporary failure retry, suppression, Turnstile failure/expiry/reuse/hostname checks, required age/consents, request references/storage logic and header/legal gates.

Browser tests at localhost, 1280x1800:

1. `/enrol`: original six student fields fillable, ₹3,800 summary, no promo field, five checkboxes, marketing initially off. Continue to Payment disabled even with all required consents and a simulated token.
2. `/privacy`: complaint button disabled for incomplete input, enabled for valid input with simulated token; actual server rejects the fake token and displays a verification error. No complaint written.
3. `/refund`: same validation and actual fake-token rejection; no refund request written.
4. `/terms`: draft renders.
5. `/KKR`: redirects to home, not a registration form.
6. Unsigned webhook and unauthorised email preview: both actual local endpoints return 401.
7. Local security headers present; CSP is report-only; no application page errors captured.

Screenshots inspected for enrolment summary, complaint form and refund form. No successful browser submission/storage/owner email was exercised in this audit. In-memory automated request tests cover stored reference and initial audit-history behaviour, not provider email delivery. Current Turnstile token expiry/reuse is delegated to Cloudflare's verification response and tested with mocks; a genuine solved challenge remains NOT VERIFIED.

The 110200 preview failure persists in the supplied latest logs. Refreshing alone is not a fix. Add the actual preview hostname in Cloudflare's existing widget, retaining embeddly.in; then run a real solved challenge before approving release.

Complaint/refund audit records are written for initial submission only. Later manual Cloud table-editor status/notes changes are not automatically audit-logged by the current application; a complete status-change audit trail is PENDING separate implementation/approval. If initial audit insertion fails, the saved request is retained and an error is logged. If owner notification throws after saving, a student can see a save error and retry, potentially creating a second request. These are residual reliability risks, not findings reported by the clean security scan.

## 7. Payments, email and legal release gates

### Payments — PENDING / NOT VERIFIED

Fee is ₹3,800, no promo; PAYMENTS_ENABLED remains false. The code's last verified hosted amount remains ₹2,900, intentionally not changed to ₹3,800 without evidence. Saving a webhook secret does not configure Razorpay Dashboard or prove its matching secret is installed there.

Production endpoint to configure after deployment approval: `https://embeddly.in/api/public/razorpay-webhook`. Prepared events: payment.captured, payment_link.paid, refund.created, refund.processed. Captured payment matching uses stored email and exact amount, not a unique registration/order reference. Ambiguous/unmatched payments go to review. Different payer emails and equal-price legacy programs remain manual-matching risks. Refund events do not change registration status or initiate an actual refund. Receipt idempotency uses payment ID; transient delivery failures keep the retry path alive. Legacy program receipt labelling still warrants separate review because receipt selection is plan-based.

No hosted-price verification, live dashboard configuration, real payment/refund or real receipt delivery was claimed. Even correct ₹3,800 checkout is insufficient by itself to unpause: legal, DNS, real verification and explicit release approval are also gates.

### Email — FAILED readiness

Fresh domain check: notify.embeddly.in Needs attention; DNS verification fails and setup is unfinished. Open More → Emails to see exact expected/failing records. In Hostinger, compare the subdomain's NS records with ns3.lovable.cloud and ns4.lovable.cloud; do not replace the root-domain nameservers. If the records already match, investigate the managed sender setup instead of repeatedly changing correct DNS. Payment-receipt delivery and current owner-notification delivery are NOT VERIFIED by this audit.

### Legal — PENDING approval

Privacy, Terms and Refund remain preview-only/unapproved by application logic; footer links appear only after approval. Real published-host gate verification is NOT VERIFIED because requests from this environment returned 403 before useful page evidence. Current /enrol points to /privacy: do not release a consent flow whose public policy is unavailable.

Confirmed facts in the current pages: Squaroots LLP; Navaharish, CEO; official contacts; Salem venue Sai Foundation, Sona College of Technology; complaints acknowledged within 3 working days and normally resolved within 30 days; full refund before start (nil deduction), case-by-case after start; approved refunds initiated within 7–10 business days.

Still need management/legal approval: registered-office wording versus training venue; exact start date or final planned-date wording; postponement/rescheduling entitlement; course-cancellation/duplicate-payment commitments; retention period; correction/deletion/consent withdrawal; certificate/attendance/conduct conditions; liability/jurisdiction; final publication wording. No legal compliance certification is asserted.

## 8. Migrations and backup

Previously approved migrations 0006 (complaint/refund storage) and 0007 (consent evidence/payment review/function execution) are in the project; their review documents record application on 27 December 2026. This audit ran no migration or restoration and modified no table/policy.

Last reported backup: **26 December 2026, 16:47:19 UTC**, supplied by the owner. Current latest snapshot, downloaded export and restoration capability are NOT VERIFIED. Before approval, inspect More → Database → Manage → Backups, confirm the latest UTC timestamp and export availability. Do not restore production as a test: restoring an old snapshot may lose later registrations and schema changes. A destructive rollback would remove new consent/review evidence and needs separately approved SQL and corresponding code changes.

## 9. Everything the owner must complete before production approval

1. Change the existing Razorpay hosted page to ₹3,800 with no promotion; provide non-secret confirmation of the displayed total.
2. Authorise the real preview/site hostnames on the existing Turnstile widget; complete a genuine challenge and arrange successful form-flow verification with invented test details only. Do not paste secrets in chat.
3. Resolve notify.embeddly.in DNS/sender setup using More → Emails and Hostinger; verify delivery with an approved test recipient, without student data.
4. Confirm registered-office wording separately from the Salem training venue, and provide final business decisions listed in section 7.
5. Obtain appropriate legal review and explicitly approve the final Privacy/Terms/Refund wording; ensure the public privacy link will be available before taking consent.
6. Inspect the newest backup and confirm a recovery/export plan; never click Restore merely to test it.
7. Review the eight remaining dependency advisories, report-only CSP and absent rate limiting. Decide on separately scoped remediation or explicit residual-risk acceptance; this audit-only decision does not make rate limiting pass.
8. Confirm who manages complaint/refund requests in Lovable Cloud and how later changes are logged; no new admin screen is being assumed.
9. After a separately approved release makes the endpoint available, configure Razorpay's webhook URL/events with the same securely stored secret, and verify delivery. Current permission authorises only simulated tests; broader transaction/email tests require a new explicit decision.
10. Review final production-host checks, including security headers, policy visibility, successful verification and receipts. Then separately approve deployment and payment activation. **Do not unpause now.**

## 10. Decision

**PENDING production approval / NO-GO for live enrolment payments.** Passing code checks, RLS probes and scans are useful evidence, but unresolved integration/approval gates prevent an end-to-end readiness claim. Existing payment pause and unapproved legal-page gates remain unchanged. No production change was made.

## Appendix A — Exact remaining advisories

| Installed package | Scope | Severity | Advisory | Source |
|---|---|---|---|---|
| domutils 3.2.2 | Production | high | domutils: Many nodes from deeply nested or wide documents cause excessive CPU use in removeSubsets() | https://github.com/advisories/GHSA-42h4-gpjh-8xhf |
| domutils 3.2.2 | Production | moderate | domutils: Deeply nested documents make find() and findAll() take quadratic time | https://github.com/advisories/GHSA-qx47-vpjg-465w |
| domutils 3.2.2 | Production | moderate | domutils: Deeply nested documents overflow the call stack during text extraction | https://github.com/advisories/GHSA-f3vc-4w2g-4762 |
| domutils 3.2.2 | Production | moderate | domutils: Deeply nested documents overflow the call stack in findOne(), existsOne() and getElementById() | https://github.com/advisories/GHSA-5pwf-qwq7-cwxj |
| domutils 3.2.2 | Production | moderate | domutils: Comparing the positions of deeply nested nodes takes quadratic time | https://github.com/advisories/GHSA-pvqx-4ghw-x6gp |
| domutils 3.2.2 | Production | high | domutils: Nested feed items multiply media objects in getFeed() | https://github.com/advisories/GHSA-67qx-9g9r-35qr |
| esbuild 0.18.20 | Development | moderate | esbuild enables any website to send any requests to the development server and read the response | https://github.com/advisories/GHSA-67mh-4wv8-2f99 |
| parse5 7.3.0 | Development | high | parse5: denial of service through incorrect low-surrogate pairing | https://github.com/advisories/GHSA-wp8c-jm64-5g84 |

## Appendix B — Initial advisories absent from the final scan

A source can appear through more than one package; table lists each reported package/source pair once. Fix versions are in section 2.

| Reported package | Severity | Advisory | Source |
|---|---|---|---|
| @vitest/mocker | moderate | Vitest: Code injection via unauthenticated manual mock registration | https://github.com/advisories/GHSA-qxg6-89mg-rqv8 |
| @vitest/mocker | moderate | Vitest: Windows backslash traversal bypasses the @vitest/mocker redirect allowlist fix | https://github.com/advisories/GHSA-xp26-3454-mjgp |
| brace-expansion | high | brace-expansion: DoS via unbounded expansion length causing an out-of-memory process crash | https://github.com/advisories/GHSA-mh99-v99m-4gvg |
| brace-expansion | high | brace-expansion: DoS via unbounded intermediate arrays, bypassing the CVE-2026-14257 mitigation | https://github.com/advisories/GHSA-rgw5-rvv9-x895 |
| brace-expansion | high | brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion | https://github.com/advisories/GHSA-qhr7-859c-m2p7 |
| brace-expansion | high | brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion | https://github.com/advisories/GHSA-6j4f-fj2g-mc7p |
| brace-expansion | moderate | brace-expansion: Quadratic-time expansion of the `{a},b}` rewrite causes CPU denial of service | https://github.com/advisories/GHSA-q2hr-2g5m-vwhr |
| cross-spawn | critical | cross-spawn: Command injection on Windows when spawning batch files | https://github.com/advisories/GHSA-ghv9-86vm-4v8m |
| cross-spawn | high | cross-spawn: Argument injection on Windows via backslashes before a double quote | https://github.com/advisories/GHSA-m6qr-m48x-3xhh |
| cross-spawn | high | cross-spawn: Command injection on Windows when the command is not a plain program name or path | https://github.com/advisories/GHSA-w3gc-668g-rf8f |
| launch-editor | moderate | launch-editor: escapeCmdArgs() omits % escaping on Windows | https://github.com/advisories/GHSA-698v-4r3x-3vcv |
| launch-editor | moderate | launch-editor: Editor CLI flag misinterpretation causing arbitrary command execution for some editors | https://github.com/advisories/GHSA-r825-w8mm-5pxw |
| launch-editor | high | launch-editor: `fs.existsSync()` existence check can be bypassed on Windows | https://github.com/advisories/GHSA-587h-7wmj-h5pm |
| minimatch | moderate | minimatch has potential denial of service via globparts amplification | https://github.com/advisories/GHSA-g3hv-75wg-m249 |
| minimatch | moderate | minimatch: minimatch.escape() output matches more or less than the literal input | https://github.com/advisories/GHSA-c859-jr93-m5j4 |
| nanoid | high | nanoid: custom generators can loop indefinitely when size is zero | https://github.com/advisories/GHSA-2v37-7h3g-55p8 |
| shell-quote | critical | shell-quote: `quote()` command injection via a line terminator in a token after a `{ comment }` token | https://github.com/advisories/GHSA-pqg4-j6r4-53mv |
| vite | low | Vite: Cross origin script execution through Vite custom middleware | https://github.com/advisories/GHSA-9jrq-w75r-8gcw |
| vite | moderate | Vite: Files outside `server.fs.allow` could be served when project paths match system paths on non-Windows machine | https://github.com/advisories/GHSA-rq7h-c2jc-7f22 |
| vite | moderate | launch-editor: escapeCmdArgs() omits % escaping on Windows | https://github.com/advisories/GHSA-698v-4r3x-3vcv |
| vite | moderate | launch-editor: Editor CLI flag misinterpretation causing arbitrary command execution for some editors | https://github.com/advisories/GHSA-r825-w8mm-5pxw |
| vite | high | launch-editor: `fs.existsSync()` existence check can be bypassed on Windows | https://github.com/advisories/GHSA-587h-7wmj-h5pm |
| vite | critical | Vite: Network-exposed development server permits remote code execution | https://github.com/advisories/GHSA-p4f5-76q4-ffq7 |
| ws | high | ws: Memory exhaustion DoS via unbounded automatic pong responses | https://github.com/advisories/GHSA-37g9-w4hg-h9qr |
