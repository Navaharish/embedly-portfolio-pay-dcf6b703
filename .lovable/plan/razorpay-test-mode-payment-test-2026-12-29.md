# Razorpay Test Mode payment test

## Confirmed inputs and safety gates

- The owner approved adding a test marker to registrations and payment reviews.
- Owner-reported latest backup: **28 December 2026, 4:47:21 PM UTC**. This confirms the timestamp reported by the owner; restoration has not been test-restored or independently verified.
- Use Razorpay **Test Mode** only. No real money, no live payment activation and no production publish.
- Preserve every existing student record, historical amount, table access rule and the live Razorpay webhook secret.
- The current test-checkout helper is inactive: there is no Test Mode page link or test webhook secret. The registration handler still blocks checkout and uses the live hosted-page path, so the isolated test path must be completed before testing.

## 1. Add the approved test marker

Apply only this additive database change:

```sql
ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;

ALTER TABLE public.payment_reviews
  ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;
```

- Existing rows remain unchanged apart from receiving the default `false` value, meaning they are real records.
- Add no public access, no new browser policy and no change to existing grants or row-level security.
- Regenerate the application's database types after the migration.
- Verify the existing table policies and record counts before and after; do not modify historical registrations or payments.

## 2. Complete the isolated test checkout

- Add the owner-supplied Razorpay Test Mode payment-page link to the existing test-checkout configuration. Never reuse the live payment-page link.
- Offer test checkout only on recognised preview/development hosts, and only when both the test page link and separate test webhook secret are configured.
- On that test path, save the registration with `is_test = true`, calculate the same ₹3,800 amount, and open the Test Mode page with the existing email, phone and name prefill.
- Bypass only the live-checkout availability hold for this explicitly configured test path. Preserve all form validation, Turnstile verification, privacy consent, course-communication consent, optional marketing consent and 18+ confirmation.
- On `embeddly.in` and other public hosts, keep checkout switched off exactly as it is now. `PAYMENTS_ENABLED` remains `false` and the live payment page is unchanged.

## 3. Add a separate signed test webhook

- Create `/api/public/razorpay-test-webhook` for Razorpay Test Mode notices.
- Verify `RAZORPAY_TEST_WEBHOOK_SECRET` against the raw request body before parsing or writing anything, using the existing Razorpay signature and payload validation.
- Scope the test webhook store to `is_test = true`; scope the existing live webhook store to `is_test = false`. A test notice must never find, mark or send a receipt for a real registration, and a live notice must never match a test registration.
- Save unmatched or ambiguous test payments as test payment-review rows. They must not mark a student Paid or send a receipt.
- Prefix test receipt subjects with `TEST`; retain the payment-based idempotency key so repeated notices do not send duplicate receipts.
- Keep test refund events review-only and identify their review references clearly as test records. They must not change registration status or trigger a real refund.
- Leave `/api/public/razorpay-webhook`, its live secret and live receipt behaviour intact.

## 4. Owner configuration, in order

1. **Cloudflare Turnstile:** add the supplied testing hostname to the existing widget's allowed hostnames, keeping `embeddly.in`.
2. **Razorpay Dashboard:** switch to **Test Mode**.
3. **Test payment page:** create a fixed **₹3,800** Payment Page with Email and Phone fields, publish it and send its link in chat. Keep the live page unchanged.
4. **Test webhook:** after the test route is ready, add a webhook on the supplied testing address with events `payment.captured`, `payment_link.paid`, `refund.created` and `refund.processed`.
5. **Webhook secret:** enter the Test Mode webhook secret only in Lovable's secure secret box when requested. Do not paste it in chat and do not replace the live secret.

No Razorpay account connection is required for this hosted-page and webhook test.

## 5. Verification with the owner

Automated checks:

- Test/live isolation in both directions, including paid registrations, manual reviews and refund notes.
- Public hosts never receive test checkout; missing page link or secret fails closed.
- Exact ₹3,800 matching, unknown email and wrong amount go to review rather than Paid.
- Duplicate notices do not duplicate receipts; failed and cancelled attempts stay Pending.
- Existing registration, payment, receipt and security regression tests remain green; check the build.

Provider-assisted checks, using an owner-controlled email:

- Successful test payment: the test registration becomes Paid and one TEST-labelled receipt arrives.
- Failed and cancelled attempts: the registration stays Pending.
- Repeated notice: no second receipt.
- Wrong amount or unknown email: manual review only.
- Test refund: a review note only, with no registration-status change and no real refund request to Razorpay.

Report provider-verified results separately from local simulated tests. If Razorpay's interactive checkout cannot be automated, the owner completes that step and the agent verifies the resulting records and events.

## 6. Clean-up and remaining gates

- After the owner reviews the results, remove only rows explicitly identified as test records; ask for confirmation before deletion.
- Do not delete or alter real registrations, payments, reviews, complaints or refund requests.
- Live-page price verification, production webhook configuration, publishing and live-payment activation remain separate owner-approved tasks.
- The live hosted page still needs its own ₹3,800 verification later; completing Test Mode does not approve live payments.
