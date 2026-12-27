CREATE TABLE public.grievances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  full_name text NOT NULL,
  email text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'received'
    CHECK (status IN ('received', 'under_review', 'resolved', 'rejected')),
  internal_notes text,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.refund_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  full_name text NOT NULL,
  email text NOT NULL,
  course_name text NOT NULL,
  payment_reference text NOT NULL,
  reason text NOT NULL,
  explanation text,
  status text NOT NULL DEFAULT 'received'
    CHECK (status IN ('received', 'under_review', 'resolved', 'rejected')),
  internal_notes text,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.request_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_type text NOT NULL CHECK (request_type IN ('grievance', 'refund')),
  request_id uuid NOT NULL,
  action text NOT NULL,
  old_status text,
  new_status text,
  actor_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX grievances_created_at_idx ON public.grievances (created_at DESC);
CREATE INDEX refund_requests_created_at_idx ON public.refund_requests (created_at DESC);
CREATE INDEX request_audit_log_request_idx ON public.request_audit_log (request_type, request_id, created_at DESC);

REVOKE ALL ON public.grievances, public.refund_requests, public.request_audit_log FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.grievances, public.refund_requests, public.request_audit_log TO service_role;

ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_audit_log ENABLE ROW LEVEL SECURITY;
-- No policies are created for anon or authenticated, so neither can read or write any row.