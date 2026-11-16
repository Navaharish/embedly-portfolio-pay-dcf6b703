CREATE TABLE public.registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  college text NOT NULL,
  department text NOT NULL,
  year_of_study text NOT NULL,
  plan text NOT NULL CHECK (plan IN ('basic','classic')),
  location text NOT NULL CHECK (location IN ('salem','chennai')),
  with_kit boolean NOT NULL DEFAULT false,
  amount_inr integer NOT NULL,
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded')),
  razorpay_payment_id text UNIQUE,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.registrations TO service_role;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
CREATE INDEX registrations_email_idx ON public.registrations (lower(email));