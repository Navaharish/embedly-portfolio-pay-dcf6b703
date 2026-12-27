# Proposed security migration — review only

**Status:** applied with the owner's approval on 27 December 2026 as `0007_approved_payment_review_consent_security.sql`. The owner reports the newest daily backup as **26 December 2026 at 16:47:19 UTC**; recovery has not been test-restored. The exact proposed SQL below was used unchanged.

## Impact

- No existing table, column, policy, registration, payment, profile, role or enrolment row is deleted or rewritten.
- Public execution of the now-unused `handle_new_user()` function is removed. Its auth trigger definition is not changed.
- Six nullable consent/age evidence fields are added to `registrations`; historical rows remain `NULL`, not falsely backfilled.
- A server-only `payment_reviews` table records ambiguous or unmatched payments without exposing them to browser roles. No raw payment payload, IP address or device fingerprint is stored.
- An index is added to `payments.user_id`.
- Rollback means a new forward migration removing only these additions and restoring the previous function grants. A database restore is not the rollback plan because later data would be lost.

## Exact proposed SQL

```sql
-- Close direct execution of the unused sign-up trigger function.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

-- Preserve separate, timestamped choices. Existing rows stay unknown (NULL).
ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS privacy_notice_version text,
  ADD COLUMN IF NOT EXISTS registration_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS course_communications_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS marketing_consent boolean,
  ADD COLUMN IF NOT EXISTS marketing_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS age_confirmed_at timestamptz;

-- Server-only manual review for unmatched or ambiguous Razorpay payments.
CREATE TABLE IF NOT EXISTS public.payment_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid REFERENCES public.registrations(id) ON DELETE SET NULL,
  razorpay_payment_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  payer_email text,
  amount_paise bigint NOT NULL,
  currency text NOT NULL,
  reason text NOT NULL,
  review_status text NOT NULL DEFAULT 'pending',
  resolution_note text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payment_reviews_registration_id_idx
  ON public.payment_reviews (registration_id);
CREATE INDEX IF NOT EXISTS payment_reviews_status_created_at_idx
  ON public.payment_reviews (review_status, created_at DESC);

GRANT ALL ON public.payment_reviews TO service_role;
REVOKE ALL ON public.payment_reviews FROM PUBLIC, anon, authenticated;
ALTER TABLE public.payment_reviews ENABLE ROW LEVEL SECURITY;
-- Intentionally no anon or authenticated policies: server-only review records.

CREATE INDEX IF NOT EXISTS payments_user_id_idx ON public.payments (user_id);
```

## Rollback SQL (separate approval required)

```sql
DROP TABLE public.payment_reviews;
DROP INDEX public.payments_user_id_idx;
ALTER TABLE public.registrations
  DROP COLUMN privacy_notice_version,
  DROP COLUMN registration_consent_at,
  DROP COLUMN course_communications_consent_at,
  DROP COLUMN marketing_consent,
  DROP COLUMN marketing_consent_at,
  DROP COLUMN age_confirmed_at;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO PUBLIC, anon, authenticated;
```

Rollback removes the new review records and consent evidence, so it is not part of automatic deployment and would require explicit destructive-change approval.

## Live verification

- Counts before/after: 9 registrations, 0 payments, 2 profiles.
- Fingerprint of all original registration columns before/after: `0d4e1b7ecb92d6c88e9ccf9caa0b1eb7` (identical).
- All six new fields remain NULL for historical rows.
- All nine original RLS policy definitions match.
- payment_reviews exists with RLS, zero client policies, no anon/authenticated privileges and server-role access.
- Neither anon nor authenticated can execute handle_new_user directly.
- No restore was performed. A full restore would lose changes since the selected backup; rollback SQL is destructive and remains subject to separate approval.

## Refund storage decision

No expanded SQL was required. The existing server-only `refund_requests.reference` unique key can hold one immutable note per `RZP:<refund-id>:<event-kind>`. Created and processed events have separate review notes, so out-of-order delivery does not reverse status or overwrite team notes. No student registration status is changed, no refund API is called, and no financial commitment is added. Webhook notes are not a replacement for the still-pending public refund request form or automatic audit history for manual table-editor changes.
