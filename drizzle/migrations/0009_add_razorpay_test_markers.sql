ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;

ALTER TABLE public.payment_reviews
  ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT false;