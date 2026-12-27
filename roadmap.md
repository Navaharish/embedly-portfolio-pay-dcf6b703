# Security remediation tracker

## Phase 1 — dependency safety (complete; residual email-parser advisories documented)

- [x] Record the approved architecture safeguards: preserve all tables, records, RLS, hosted Razorpay pages, anonymous registration, and KKR pricing/kit/locations.
- [x] Inspect production advisories and installed lockfile versions.
- [x] Check Zod 3 compatibility: no patched Zod 3 exists for GHSA-mrhx-c7xc-m3w5; the owner approved direct Zod 4.6.6.
- [x] Apply compatible transitive updates and install the owner-approved direct Zod 4.6.6 release. No compatible parent release currently admits patched domutils >4.0.2.
- [x] Re-run dependency scan, typecheck, build, and application/registration/payment/email tests: 55 tests pass and build is clean; only domutils advisories remain through @react-email/render and @react-email/components.

## Phase 2 — account and database hardening (live settings inspected; changes waiting at approval gate)

- [x] Verify live authentication and admin dependencies: public sign-up is enabled, anonymous accounts are off, and no app/admin code creates accounts. The owner approved disablement; live settings now confirm public sign-up is off, anonymous accounts remain off, and both registration pages return 200.
- [x] Obtain backup evidence: the owner reports the newest daily snapshot as 25 December 2026 at 16:47:23 UTC. Recovery has not been test-restored.
- [x] Present exact SQL, impact and rollback for approval: restrict handle_new_user execution, add nullable consent evidence, add server-only payment review records, and index payments.user_id.
- [x] Apply only the approved non-destructive migration; no historical student or payment rows modified.

## Phase 3 — forms, privacy and HTTP protections (in progress)

- [x] Add Turnstile to /enrol with the owner's site key and backend-only TURNSTILE_SECRET_KEY; the server refuses missing, invalid, expired or foreign-hostname tokens. A real solved-token submission can only be checked on embeddly.in after publishing.
- [x] Remove the standalone /KKR page and form at the owner's request (27 December 2026); /KKR redirects home and existing records are kept.
- [x] Add fail-closed server verification with no IP/device fingerprints; five mocked tests cover success, rejection, outage, malformed responses and token limits.
- [x] Require an affirmative 18+ self-declaration on both forms without identity documents, IPs or device fingerprints; schema and browser checks pass.
- [ ] Display privacy notice before data collection and separate registration, course-communication and optional marketing choices; evidence storage awaits migration approval.
- [x] Draft /privacy (with Grievance Officer and complaint process), /terms and /refund from owner-supplied facts; each has an internal review status and is served only on preview hosts until marked approved. Legal entity confirmed as Squaroots LLP; footer shows the company block.
- [ ] Owner/legal confirmations before any legal page is approved: registered-office wording, complaint timelines, refund amounts/deductions/processing days, commencement date, retention and deletion wording, liability and jurisdiction.
- [x] Add nosniff, referrer, permissions, production HSTS and anti-framing headers; preview framing remains available and real local responses return 200.
- [x] Add and verify a report-only CSP allowing fonts, Cloudflare Turnstile and hosted payments; real responses and both browser forms pass without console errors. Enforcement remains untested and off.
- [x] Owner approved the three empty complaint/refund storage tables on 27 December 2026. Applied the exact SQL from .lovable/reviews/requests-migration-review.md as 0006_create_complaint_refund_storage; existing tables and policies are untouched.
- [x] Request management choice: Lovable Cloud backend only, no administrator page or new sign-in flow. Manage status, internal notes and resolution dates in the Cloud table editor; audit-log writes must be implemented explicitly (the storage migration contains no audit trigger).
- [ ] Build the privacy complaint and refund request forms with reference numbers, acknowledgement, Turnstile and server validation; connect server-only writes and audit records. Legal pages remain preview-only until approval.
- [ ] Footer links to /privacy, /terms and /refund appear automatically once each page is marked approved.
- [ ] Compare rate-limiting options, verified costs and limitations; Turnstile alone is not rate limiting and no new service/limiter is approved yet.

## Phase 4 — Razorpay and receipts (pending external confirmation)

- [ ] Reconfirm current course prices and promotions immediately before any payment configuration or activation; do not assume earlier ₹4,000/₹3,600 facts remain valid.
- [x] Verify current official Razorpay events, payloads, signatures, retries and ordering before webhook changes.
- [x] Add strict payload validation, exact-paise matching and conditional Pending → Paid updates; nine webhook tests pass and existing receipt idempotency is preserved.
- [ ] Add manual-review persistence for ambiguous/unmatched payments and refund handling; no Paid status or receipt for ambiguous payments. Await migration approval.
- [ ] Request RAZORPAY_WEBHOOK_SECRET securely and guide Dashboard setup; no credentials in chat or browser code.
- [ ] Standard payments stay paused until the reconfirmed amounts are verified on Razorpay; no dynamic orders or production workflow switch without separate approval.
- [ ] Verify notify.embeddly.in before claiming live receipt delivery.

## Phase 5 — evidence and production release gate (pending)

- [ ] Run focused security regressions, full tests, typecheck, build, dependency/database/security scans, browser checks and production-header checks.
- [ ] Produce the evidence report: fixes, files, migrations, configuration, actual results, remaining vulnerabilities and external actions.
- [ ] Obtain explicit owner approval before production deployment or live payment changes.

## Previously identified external work still open

- [ ] Vercel deployment — awaiting owner's Vercel project and final address.
- [ ] WhatsApp assistant paused — awaiting business connection and booking details.

## Current approved payment and email work

- [x] Set the new Basic fee to ₹3,800 and remove promo codes across enrolment, FAQ, chatbot, terms and receipt preview; old unpaid registrations remain unchanged.
- [x] Owner reconfirmed backup as 26 December 2026, 16:47:19 UTC. Applied exactly the approved SQL as 0007; original registration fingerprint and all nine policies match; historical consent fields stay NULL.
- [ ] Save ambiguous/unmatched payments for manual review with safe retries; keep historical totals unchanged.
- [ ] Record refund events for review only with deduplication; do not change registration status or send refunds.
- [ ] Exercise isolated simulated payment, refund, signature and receipt regressions; no Razorpay Test Mode webhook or real transactions.
- [ ] Verify email DNS: owner needs Hostinger guidance; notify.embeddly.in currently needs attention.
- [ ] Provide evidence and remaining external actions; do not publish or unpause payments.
