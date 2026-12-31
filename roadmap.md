# Security remediation tracker

## Enhancement and bug-fix brief — 31 December 2026
- [x] Feedback videos: only the first video on screen autoplays (muted), pauses off screen, one at a time; visitor play/pause wins. Checked at desktop and phone sizes.
- [x] Carousels also hold while hovered or while the tab is hidden.
- [x] "Basic" label removed; the single program is "Embeddly 2.0 Workshop".
- [x] Footer Privacy Policy opens the full policy in a popup (Escape, outside click, Close); /privacy page kept.
- [x] Owner confirmed kit price at ₹3,500; separate from the workshop fee.
- [x] "30+ Electronics Components" benefit added; Embedded Kits page at /kits, in both menus and the footer, separate from enrolment.
- [x] Razorpay root cause: every notice to embeddly.in on 30 Dec was refused (401) because the saved webhook secret does not match the one in Razorpay. One registration from 30 Dec 04:58 UTC is still Pending.
- [ ] Owner: set the same new secret in Razorpay (webhook → Edit → Secret) and in the secure box here; then publish.
- [x] Keep supplied kit image/video and latest ₹3,450 price; hide detailed individual/shared lists per latest answer; seller confirmed as Squaroots LLP.
- [x] Owner revised kit price to ₹3,450; rechecked separate hosted link https://rzp.io/rzp/HXVjytU at ₹3,450 in Live Mode and enabled kit purchase.
- [x] Added read-only private admin payments list with existing saved payment IDs, amounts, status and IST dates; real admin read/refresh and mobile checks passed, anonymous access denied. No schema or record changes. Order IDs are not yet stored against hosted registrations.
- [ ] After the answer and a backup time: store the Razorpay order number, record failed payments, and (if chosen) add the admin payments list.
- [ ] A real payment confirming the payment ID is saved and the receipt is sent is still not done; email records for notify.embeddly.in still need fixing.

## Selected automatic emails — 30 December 2026
- [x] Keep verified-payment student receipts and add a fixed lead@embeddly.in payment alert with separate payment-based deduplication.
- [x] Add complaint/refund alerts to lead@embeddly.in and reference confirmations to the validated submitter after successful storage; email failures never lose a saved request.
- [x] All 149 regression tests passed; all three new email templates rendered successfully. Independent security review clean. No actual delivery test while notify.embeddly.in needs attention.
- [ ] Owner: correct failing records shown in More → Emails; publish the updated app. Inbox delivery remains unverified.

## Live payments switched on — 30 December 2026
- [x] Owner approved live payments; checkout opens only for the verified ₹3,800 total and sends students to https://rzp.io/rzp/vfMPGDlQ.
- [ ] Owner: publish the site so embeddly.in gets the change.
- [ ] Owner: add the webhook in Razorpay Live Mode (https://embeddly.in/api/public/razorpay-webhook, events payment.captured, payment_link.paid, refund.created, refund.processed) using the same secret saved earlier; without it paid students stay Pending and get no receipt.
- [ ] Owner: fix the notify.embeddly.in email records (More → Emails) so receipts can be delivered.
- [ ] A real solved security check and a real payment are still unverified on embeddly.in.

## Trainer addition and three-second rotation — 30 December 2026
- [x] Add Navaharish Venkatesh with supplied portrait, role and five responsibilities alongside Akshay on Home, Program, Enrol and Trainer.
- [x] Remove “Manual navigation” and rotation instruction text from every carousel; preserve arrow controls and reduced-motion behavior.
- [x] Owner chose admin-adjustable timing. Apply a shared three-second default to all photo/video carousels; change only the saved publication speed from 2.5 to 3 seconds, preserving its media and other content.
- [x] Desktop/mobile checks verify both trainers and portrait delivery on Home, Program, Enrol and Trainer; Home photo/video and Experience gallery rotate using 3000ms timers. Clear reduced-motion portrait check passes; all 141 tests pass and build OK. No app deployment or payment activation.

## Compact Home and automatic carousels — 30 December 2026
- [x] Remove rotation buttons; start all carousels automatically with reduced-motion support, arrows to stop, and stop on video playback.
- [x] Reduce Home syllabus to four compact headings and small supplied photos.
- [x] Desktop/mobile browser checks verify automatic photo/video rotation, arrows stopping motion, reduced-motion manual navigation, compact syllabus images, no overflow and Home gallery removal. Learning Experience retains all 11 published gallery photos and rotates automatically. All 140 tests pass; build OK.
- [x] Owner clarified removal of the whole “Cohort 1 in pictures” section from Home; keep the Learning Experience gallery and Home introduction carousel.

## Home updates — 30 December 2026
- [x] Remove Who we are on Home only; replace its four-stage presentation with syllabus cards, bullet outcomes and one relevant supplied photo per topic.
- [x] Verified both photo carousels automatically advance and pause at 1280px and 390px; all four single syllabus photos load, Who we are is absent, no horizontal overflow, payment disabled. 139 regression tests passed; build OK.
- [x] Save owner’s new Live Mode link https://rzp.io/rzp/vfMPGDlQ; hosted page confirms INR 380000 paise and is_test_mode false. Keep payments paused; no transaction or deployment.

## Current approved work — 29 December 2026

- [x] Add and verify one saved admin speed for both Home photo carousels. Signed-in browser checks exercised save, reload, both preview rotations, pause, draft discard and mobile controls. Default remains 5.5 seconds; no content was published.
- [x] Add Cloudinary video-address editing and provide official upload guidance.
- [x] Integrate the owner's supplied Cloudinary videos in FB1 → FB2 → FB3 order. All three decoded and played on Home, Enrol and Experience at desktop/mobile widths; previous playback paused when the next video played. Neutral FB labels avoid unconfirmed student attribution; old portrait covers were removed rather than assigned to new clips. 132 tests passed and build OK. No content publication, deployment or payment activation.
- [x] Apply legal-draft approval and verify public policy links without internal placeholders. All three policies are readable in the updated app; no deployment occurred and unresolved legal details were not invented.
- [ ] Razorpay Test Mode (plan approved 29 December 2026; hosted test page + separate signed test webhook, no account connection needed).
  - [x] Test-only checkout switch: offered only on preview hosts and only when the test page link and RAZORPAY_TEST_WEBHOOK_SECRET exist; TEST MODE label on the form; TEST-labelled receipt subject. Inactive now (no link, no secret). 139 tests pass.
  - [ ] Waiting on owner: latest backup time + approval for the `is_test` marker on registrations and payment_reviews.
  - [ ] After approval: migration, registration handler writes test rows on preview hosts only, live/test webhook stores scoped by marker, new /api/public/razorpay-test-webhook route, isolation tests.
  - [ ] Owner steps: add preview address to Cloudflare Turnstile, create ₹3,800 Test Mode payment page (send link), create Test Mode webhook, enter its secret in the secure box.
  - [ ] Run success / failure / cancel / duplicate / mismatch / refund checks together, then remove test rows.
- [ ] Verify hosted live price at ₹3,800 after the owner updates it; live payments and deployment remain paused.

Verification: 132 tests passed; latest build OK. Cloudinary playback is now browser-verified across all three public pages at desktop/mobile widths. The Cloudflare registration challenge returned HTTP 400 during local browser checks and was not solved; registration submission and real Razorpay Test Mode payments remain untested. Payment hold remains in place.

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
- [x] Privacy notice shown before the enrolment fields; separate mandatory registration and course-communication consents plus optional marketing (unchecked by default); notice version and server timestamps saved, no IP/device data. Student-facing links and privacy consent now remain unavailable until the Privacy Policy is approved; legal drafts remain preview-only.
- [x] Draft /privacy (with Grievance Officer and complaint process), /terms and /refund from owner-supplied facts; each has an internal review status and is served only on preview hosts until marked approved. Legal entity confirmed as Squaroots LLP; footer shows the company block.
- [ ] Owner/legal confirmations before any legal page is approved. Confirmed 27 December 2026: complaint acknowledgement 3 working days, resolution 30 days, full refund before start (deduction nil), after start case by case, refunds initiated in 7–10 business days. Still open: registered-office wording (owner answered with the training venue instead), commencement date, refund on postponement, retention and deletion wording, liability and jurisdiction.
- [x] Add nosniff, referrer, permissions, production HSTS and anti-framing headers; preview framing remains available and real local responses return 200.
- [x] Add and verify a report-only CSP allowing fonts, Cloudflare Turnstile and hosted payments; real responses and both browser forms pass without console errors. Enforcement remains untested and off.
- [x] Owner approved the three empty complaint/refund storage tables on 27 December 2026. Applied the exact SQL from .lovable/reviews/requests-migration-review.md as 0006_create_complaint_refund_storage; existing tables and policies are untouched.
- [x] Request management choice: Lovable Cloud backend only, no administrator page or new sign-in flow. Manage status, internal notes and resolution dates in the Cloud table editor; audit-log writes must be implemented explicitly (the storage migration contains no audit trigger).
- [x] Complaint form on /privacy and refund request form on /refund: Turnstile verified on the server, CMP-/REF- references, server-only writes, a 'submitted' history record and an owner notification without student details. One test complaint and refund were stored, confirmed and deleted by id; notification reported sent. A real solved security check is still untested (needs the preview address authorised in Cloudflare or the live site).
- [ ] Footer links to /privacy, /terms and /refund appear automatically once each page is marked approved.
- [x] Rate limiting: owner chose the security check only for the forms (27 December 2026); no extra limiter.

## Phase 4 — Razorpay and receipts (pending external confirmation)

- [x] Owner reconfirmed ₹3,800 with no promotion; site updated. Hosted-page price verification still awaits the owner's change and confirmation.
- [x] Verify current official Razorpay events, payloads, signatures, retries and ordering before webhook changes.
- [x] Add strict payload validation, exact-paise matching and conditional Pending → Paid updates; nine webhook tests pass and existing receipt idempotency is preserved.
- [x] Add server-only manual-review persistence for ambiguous/unmatched payments and immutable refund-event notes. No Paid update or receipt for ambiguous payments; no registration-status change for refunds.
- [x] Save RAZORPAY_WEBHOOK_SECRET through secure input; no value exposed. Dashboard URL/events supplied in the evidence report; configuration remains an owner action after release approval.
- [x] Standard payments stay explicitly paused; hosted ₹3,800 verification and separate production approval are still required. No dynamic orders or production workflow switch.
- [ ] Verify notify.embeddly.in before claiming live receipt delivery.

## Phase 5 — evidence and production release gate (pending)

- [x] Run focused payment/refund/receipt regressions, full suite (84 passing), latest build checks, live read-only access checks, and browser checks. Independent review clean.
- [x] Fresh basic/deep security and dependency scans completed 27 December 2026; eight unique dependency advisories remain and are documented.
- [ ] Production-host verification remains blocked: read-only requests return 403 from this environment; no deployment authorised.
- [x] Produce current payment/email evidence report with exact scope, actual results, limits and external actions.
- [ ] Obtain explicit owner approval before production deployment or live payment changes.

## Previously identified external work still open

- [ ] Vercel deployment — awaiting owner's Vercel project and final address.
- [ ] WhatsApp assistant paused — awaiting business connection and booking details.

## Current approved payment and email work

- [x] Set the new Basic fee to ₹3,800 and remove promo codes across enrolment, FAQ, chatbot, terms and receipt preview; old unpaid registrations remain unchanged.
- [x] Owner reconfirmed backup as 26 December 2026, 16:47:19 UTC. Applied exactly the approved SQL as 0007; original registration fingerprint and all nine policies match; historical consent fields stay NULL.
- [x] Save ambiguous/unmatched payments for manual review with safe retries; historical totals unchanged.
- [x] Record refund events in existing refund_requests for review only with unique event references; no registration-status changes or refund API calls.
- [x] Exercise isolated simulated payment, refund, signature and receipt regressions; 84 tests pass. No Razorpay Test Mode webhook or real transactions.
- [ ] Verify email DNS: owner needs Hostinger guidance; notify.embeddly.in currently needs attention.
- [x] Provide evidence and remaining external actions; nothing published and payments still paused.

## Final security verification — 27 December 2026

- [x] Read the final audit requirements and start fresh basic, deep and dependency scans.
- [x] Owner confirmed audit-only rate-limiting gap documentation; no custom limiter or new service.
- [x] Verify compatible dependency fixes: 93 tests/13 files pass, platform typecheck build OK, production build exit 0, browser checks pass with simulated-token limits.
- [x] Verify live permissions: all nine tables RLS on, nine policies preserved; 16 server-only permission checks, anonymous count-only probes and role RPC denial pass; no student data read/written.
- [x] Deliver final-security-readiness report: eight unresolved dependency advisories, no rate limiter, report-only CSP, DNS/Turnstile/legal/payment release gates documented.
- [x] Deep security scan complete at 08:50:36 UTC, zero findings; independent review of updates clean, zero findings.
- [ ] External/legal release gates and explicit production approval — owner actions only.

## Approved whole-website redesign — 28 December 2026
- [x] Dark-and-lime shared design system and adapted logo/favicon.
- [x] Recompose Home and restyle all existing pages without changing business or security logic.
- [x] Replace /experience with interactive four-stage Cohort 1 journey, real-photo lightbox and four feedback videos.
- [x] Verify desktop/mobile layouts, journey interactions, video delivery and regression suite; keep payments paused and do not publish.

Redesign verification: 96 tests pass; desktop and mobile page checks, tablet/reduced-motion checks, lightbox keyboard/focus navigation, scroll progress and all four real video playbacks pass. Latest platform build OK. No publication, payment activation or student-data writes.

## Homepage media and light theme — 28 December 2026
- [x] Put all four supplied feedback videos and all seven supplied photos before program/trainer content on Home; keep original testimonials.
- [x] Move the shared trainer profile towards the bottom of Home.
- [x] Light theme applied to the whole website (owner-confirmed): near-white surfaces, violet ink from the original logo, pale lime tint; original purple logo and matching favicon.
- [x] Verify Home media, gallery navigation and mobile layout; 4 videos, 7 photos, next/close/focus restoration and mobile overflow checks pass, 96 regression tests pass, platform build OK. Registration and payments unchanged.

## Motion and theme choice — 28 December 2026
- [x] Remove the "View LinkedIn page" link from the collaborator card.
- [x] Add more background animation and interaction across the site (reduced-motion safe).
- [x] Offer a light/dark theme choice.

## Home registration and Cohort 1 organisation — 28 December 2026
- [x] Reuse the full enrolment form on Home with a compact “See more” view.
- [x] Add responsive photo and video carousels; remove feedback 1 and order feedback 3, 4, then 2.
- [x] Add the compact animated four-stage Cohort 1 timeline to Home.
- [x] Reorganise Home around registration, Who we are, Cohort 1 and the trainer; remove KarthiKesh Robotics site-wide.
- [x] Verify mobile/desktop behaviour, themes, regression tests, ₹3,800 pricing and paused payments.

Verification: 97 tests pass; platform build OK. Desktop/mobile Home, reduced motion, carousels, lightbox focus, timeline selection, /enrol, /experience, public pages in light/dark and /KKR redirect checked. No publication, payment activation or student-data writes.

## Compact registration and automatic galleries — 28 December 2026
- [x] Include all seven supplied photos in the automatically rotating Home introduction and gallery.
- [x] Keep the registration section immediately below the introduction; shorten the collapsed view and use Show more / Show less.
- [x] Replace the separate feedback-board feature with the general photo gallery on the Cohort 1 page.
- [x] Verify mobile/desktop rotation, form expansion, preserved input and reduced motion; keep payments paused and do not publish.

Verification: 98 regression tests pass; platform build OK. Desktop (1280×1800) and mobile (472×646) checks exercised actual automatic advancement in both Home photo carousels, pause controls, all seven images including the board, Show more / Show less, retained typed details, the immediate registration position, no horizontal overflow and disabled payment. The Cohort 1 page has no separate board feature; its general gallery retains all seven images. Reduced-motion mode starts paused and manual navigation works. No real registration submission, publication or payment activation.

## New PCB photos and faster access to registration — 28 December 2026
- [x] Add the five supplied PCB design/fabrication images to the fourth journey stage and both general galleries; preserve the original seven.
- [x] Lead the 12-photo Home carousel with the five new PCB images.
- [x] Shorten the Home introduction on mobile, reserve stable photo height and keep the real compact registration form immediately after it.
- [x] Prevent the floating chat control from covering the Home registration form while it is in view.
- [ ] Check new image delivery, carousel controls/rotation/swipe, gallery and journey membership, mobile/desktop form access and paused payments; run regressions without publishing.

## Complete enhancement brief — 29 December 2026
- [x] Confirm Home layout: trust sections before a full visible form; apply program information, learning outcomes, trainer, feedback, then registration using existing components.
- [x] Remove advertised seat counts from program, Contact, FAQ, Terms, shared calls to action and chatbot.
- [x] Screenshot sections follow the visitor-selected light/dark theme.
- [x] Verify Home section order, full form visibility, mobile layout and retained payment pause at 1280, 578 and 375 pixels; light/dark switch retains entered details.
- [x] Certificate guaranteed for workshop completers; shown in learning outcomes and Terms.
- [ ] Admin content management and separate admin address — owner confirmed admin@squaroots.com and no new profile fields; account creation and real admin login still await the owner; content storage approved and applied; no changes to existing student data.
- [x] Prepare complete two-table content-storage SQL, access rules and rollback for owner review in .lovable/reviews/admin-content-storage.md; approved and applied on 29 December using the owner-reported 28 December 16:47:21 UTC backup.
- [ ] Cloudinary hosting setup — owner needs an account and connection guidance; no media sent to another service.
- [x] /enrol sequence: introduction, information card, PCB-focused outcomes, trainer, feedback, complete form. Shared sections preserve the visitor's theme and existing media.
- [x] Scroll-aware header hides on downward scroll and returns upward or on keyboard focus; checked desktop/mobile.
- [x] One shared video-play listener pauses other playing videos; real feedback 3 → 4 handoff checked on /experience, unit test retained.
- [x] Retired KKR and PCB event pages have no public content or navigation links; permanent redirects retained for old shared URLs and legacy receipt facts preserved.
- [x] 100 regression tests pass; latest platform build OK. No student data, payment activation or publication.
- [ ] Payment sandbox verification only after the enhancement checks and external test configuration; no real payments or publishing.

## Content storage approval — 29 December 2026
- [x] Apply the exact approved two-table migration; no business rows or existing access policies changed.
- [x] Verify live content grants/policies: 11 read-only checks pass; all nine existing policy fingerprints and registration/payment fingerprints match; both content tables are empty; 100 regression tests pass; platform build OK; independent review clean.
- [ ] Admin dashboard and real admin login await account creation; no publication or payment activation authorised.

## Admin content page — 29 December 2026
- [x] Admin role granted to admin@squaroots.com; private sign-in at /auth and content editor at /admin (owner confirmed embeddly.in/admin, content only; student records stay backend-only).
- [x] Edit Home text, Home carousel, photo gallery (order, captions, cropping, position, padding) and student videos; save draft, preview, publish, discard.
- [x] Uploads go to private storage through a one-time slot issued only to the verified admin; public pages read published content only and fall back to the code content.
- [x] Checked signed in as the admin: upload, save draft, draft not visible publicly, reload, discard, sign out. 117 tests pass. Publish was not pressed against the live content.
- [ ] Not built yet from the brief: Cloudinary video delivery (needs the owner's Cloudinary account), editing of other pages' text, password reset page for the admin.
