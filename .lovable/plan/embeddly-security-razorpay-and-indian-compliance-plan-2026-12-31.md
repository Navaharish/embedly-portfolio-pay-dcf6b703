# Embeddly security, Razorpay and Indian compliance plan

## What I checked today (31 Dec 2026)

- Security scans: no open findings in any scanner (some scans are a few days old and will be re-run).
- Database check: no table is open to the public. Five tables are reachable only by the server (registrations, payment reviews, complaints, refund requests, audit log). One note: the role-check function can be called by signed-in users, which the access rules need.
- Records: 2 registrations (both ₹3,800, both Pending, no payment ID), 0 payment reviews, 0 complaints, 0 refund requests, 1 admin account. Nothing will be deleted.
- Razorpay: every payment notice sent to embeddly.in on 30 and 31 Dec was refused (latest two at 03:42 and 03:44 UTC today). No notice has arrived since, so I cannot yet confirm the new secret works. This is the top priority.
- Dependencies: one indirect package used by the email templates (domutils) has 2 high and 4 moderate advisories with a fix available.
- Page protections: security headers are on; the content rules run in "report only" mode and are not yet enforced.
- Admin sign-in: password only, no second step.
- No invoice system, no shipping policy for kits, and no data-request (access, correction, erasure, withdrawal) form exist yet.

## How this differs from the brief

The brief assumes customer accounts, orders created on the server and an Oracle relay. Embeddly has none of these: students pay without accounts on Razorpay's own hosted pages (your earlier choice), and there is no Oracle server. Those items will be marked "Not applicable" with the reason, not built.

## Step 1 — Audit report (no changes to the site)

A written report saved to your Files covering all 12 audit areas, each finding with severity, affected part and fix, and every control labelled with one of your six statuses. It includes what Lovable Cloud does and does not provide (log retention, where logs are stored, backups).

## Step 2 — Razorpay (highest priority)

1. Confirm notices are accepted: after you publish, use "Send test / resend" on the webhook in Razorpay and I read the result on the live site.
2. Double check with Razorpay itself: after the signature passes, the server also asks Razorpay for the payment and marks a student Paid only when Razorpay says it is captured, in INR, for the stored fee. If Razorpay cannot be reached, the notice is retried instead of trusted. I first confirm the connected Razorpay account is the Live one; if not, this part waits.
3. Payment event log: every notice is recorded once (event number, type, payment ID, order ID, outcome), so repeats are recognised and failed payments are visible. Refused notices are counted without storing their contents.
4. Reconciliation: a "Compare with Razorpay" button in Admin → Payments lists captured Razorpay payments that are not matched to a registration, read-only. This is how the two Pending registrations get resolved; matching stays your manual decision.
5. Unchanged: the two payment links, the ₹3,800 and ₹3,450 amounts, refund handling (review only), and all existing records.

## Step 3 — Site and admin protection

- Update the vulnerable email-template package and re-run tests.
- Enforce the content rules (after adding Cloudinary video and Razorpay) once every page passes a browser check on desktop and phone.
- Second-step sign-in for the administrator with an authenticator app; Admin opens only after the code.
- Admin "Security" tab: payments confirmed, payments needing review, refused and repeated notices, refund notices, complaint and refund activity, admin content changes. No card data, no secrets.
- Not built, reported instead: request rate limiting and failed-login tracking (Lovable Cloud has no standard feature for these; your earlier choice was documentation only), database-change history and backup status (visible in the backend, not readable by the site).

## Step 4 — Indian compliance (prepare, not certify)

- Data requests: add Access, Correction, Erasure and Consent withdrawal to the existing complaint form, with reference numbers and audit entries.
- Documents in your Files: retention and deletion procedure, breach response and CERT-In six-hour reporting procedure, list of outside services that handle student data (Razorpay, Cloudflare, Cloudinary, Lovable Cloud, email), PCI responsibility split with Razorpay.
- DPDP and CERT-In dates and duties will be checked against official sources before I write them; nothing will be labelled compliant without evidence.
- Legal pages: add a Shipping and Delivery policy for kits and a clear list of charges, using placeholders where you have not given facts.

## What I need from you (asked one at a time while I work)

- Publish, then resend a Razorpay notice.
- Latest backup date and time, before the payment event log is added.
- Complaint acknowledgement: keep "3 working days" or change to the 48 hours the e-commerce rules state.
- Kit delivery: areas, timelines, charges, returns.
- GST: whether Squaroots LLP is registered, GSTIN, HSN codes and rate. Invoices are not built until then.
- CERT-In contact person, and the registered office address still unconfirmed.
- An authenticator app on your phone for the admin second step.

## Step 5 — Testing and final report

Automated tests for forged, repeated and wrong-amount notices, fake success pages, price tampering, access to private tables and admin pages without rights, and unsafe input. Real payment testing only in Razorpay Test Mode, which still needs your test page and test webhook. The final report lists what was verified, what is pending and why.

## Technical details

- New table `payment_events` (server-only, RLS on, no policies): `event_id` unique, `event_type`, `razorpay_payment_id`, `razorpay_order_id`, `amount_paise`, `outcome`, `is_test`, `received_at`. Additive; adds nullable `razorpay_order_id` to `registrations`.
- Webhook: read `x-razorpay-event-id`; insert-or-ignore before processing; then `GET payments/{id}` through the Razorpay connection (`status === "captured"`, amount, currency) before `markPaid`; 5xx on read failure.
- Reconciliation: admin-only server function listing `GET payments?from&to&count=100`, compared with `registrations.razorpay_payment_id`.
- CSP: add `media-src https://res.cloudinary.com` and storage hosts, then switch header from Report-Only to enforced in `src/lib/security-headers.ts`.
- MFA: TOTP enrol/verify on `/auth`; `/admin` guard and admin server functions require `aal2`.
- `bun update --ignore-scripts --recursive domutils`.
- `has_role` stays executable by signed-in users (policies depend on it; it only answers for the caller).

## Optional ideas

- Wrap `auth.uid()` in existing policies for speed (9 performance notes; no access change).
- Admin view for complaints and data requests (currently backend only by your choice).
