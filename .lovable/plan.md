# Plan: Supabase status and Razorpay Test Mode payment test

## 1. Supabase — already connected, nothing to migrate

Your site already stores everything in Lovable Cloud, and Lovable Cloud runs on Supabase. Checked today:

- All 11 tables (registrations, payments, payment reviews, complaints, refund requests, admin content, profiles, roles and so on) live there.
- It currently holds 9 registrations, 0 payments and 0 payment reviews.
- Admin sign-in, the registration form, the complaint and refund forms and uploaded media all use it.

You do not need a Supabase account, and there is nothing for you to do. No work is planned for this part.

If what you really want is a separate Supabase project under your own Supabase account, tell me when you review this plan. That is a different and larger job: it means moving the data, the admin account and uploaded files, and it removes the managed backend.

## 2. Razorpay Test Mode — what will be built

Goal: a full practice payment with no real money, without touching real students or the live payment setup.

What exists now (checked today):

- The live payment button is switched off, and the live payment page is still the old one (not yet ₹3,800).
- The site confirms payments only when Razorpay sends a signed notice (webhook). It handles "payment captured", "payment link paid", "refund created" and "refund processed".
- No Razorpay account connection exists, and none is needed for this test: the hosted payment page plus the signed notice is enough.

What I will add:

1. A test-only payment path
   - A second, separate address for Razorpay's test notices, with its own secret. The live address and live secret are not changed.
   - A place for your Test Mode payment page link, used only on the testing address of the site, never on embeddly.in.
   - On the testing address, the form shows a clear "TEST MODE — no real money" label and "Continue to Payment" opens the test page. On embeddly.in the button stays switched off exactly as now.

2. Keeping test data apart from real students
   - One small, approved database change: a "test" marker on registrations and payment reviews (default: not test). Existing 9 registrations stay untouched and are marked real.
   - Test notices can only match test registrations; live notices can only match real ones.
   - Test receipts are sent with a "TEST" label in the subject.

3. Test run (done together)
   - Successful payment → registration turns Paid, one receipt arrives.
   - Failed payment and cancelled payment → registration stays Pending.
   - Same notice sent twice → no second receipt.
   - Wrong amount or unknown email → goes to manual review, not Paid.
   - Refund from the test dashboard → recorded as a review note only.

4. Clean-up
   - After you confirm the results, I remove the test registrations and test review rows (only rows carrying the test marker).

Not included: switching on live payments, changing the live page to ₹3,800, or publishing. Each still needs your separate approval.

## 3. What you need to do (I will guide you one step at a time)

Step A — Security check on the testing address
- In Cloudflare → Turnstile → your Embeddly widget → add the testing address I give you to the allowed hostnames (keep embeddly.in). Without this the form cannot be submitted during testing.

Step B — Switch Razorpay to Test Mode
- Log in to the Razorpay Dashboard and turn on the "Test Mode" switch at the top. Everything below is done while it is on.

Step C — Create the test payment page
- Payment Pages → Create Payment Page → fixed amount ₹3,800, with Email and Phone fields.
- Publish it and send me the page link. A link is safe to paste in chat.

Step D — Create the test webhook
- Accounts & Settings → Webhooks → Add New Webhook (still in Test Mode).
- Webhook URL: the test address I give you after building.
- Secret: make up a long random phrase. Type the same phrase into the secure box I open for you in Lovable. Never paste it in chat.
- Events: payment.captured, payment_link.paid, refund.created, refund.processed.

Step E — Make the practice payments
- Fill the form on the testing address with an email you can open, press Continue to Payment, and pay with Razorpay's test details (test card or the test UPI ID "success@razorpay"; "failure@razorpay" for a failed payment). I will give the exact details at that step.
- Tell me when each one is done; I check the result on my side and report it.

## Technical details

- Migration (needs your approval before running, latest backup time requested first): add `is_test boolean not null default false` to `registrations` and `payment_reviews`; no policy changes, both tables stay server-only.
- New route `src/routes/api/public/razorpay-test-webhook.ts` reusing `handleRazorpayWebhook` with `RAZORPAY_TEST_WEBHOOK_SECRET` and a store scoped to `is_test = true`; the existing route's store is scoped to `is_test = false`.
- `RAZORPAY_TEST_PAYMENT_PAGE_URL` read on the server; test checkout returned only when the request host is a recognised preview/dev host (existing internal-host check) and both test settings are present. `PAYMENTS_ENABLED` stays `false`.
- Webhook testing address: the project's `-dev.lovable.app` host, because the editor preview host rejects Razorpay's calls.
- Registration handler sets `is_test = true` only on internal hosts when test checkout is configured.
- Receipt subject prefixed with "TEST" when the matched row is a test row; idempotency key unchanged.
- Tests: test/live isolation in both directions, host gating, missing test secret fails closed, existing 132 tests stay green.
- Known gap unchanged: matching is by email and exact amount, so a different payer email goes to manual review.
