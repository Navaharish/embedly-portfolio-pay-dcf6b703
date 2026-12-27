REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS privacy_notice_version text,
  ADD COLUMN IF NOT EXISTS registration_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS course_communications_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS marketing_consent boolean,
  ADD COLUMN IF NOT EXISTS marketing_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS age_confirmed_at timestamptz;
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
CREATE INDEX IF NOT EXISTS payment_reviews_registration_id_idx ON public.payment_reviews (registration_id);
CREATE INDEX IF NOT EXISTS payment_reviews_status_created_at_idx ON public.payment_reviews (review_status, created_at DESC);
GRANT ALL ON public.payment_reviews TO service_role;
REVOKE ALL ON public.payment_reviews FROM PUBLIC, anon, authenticated;
ALTER TABLE public.payment_reviews ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS payments_user_id_idx ON public.payments (user_id);