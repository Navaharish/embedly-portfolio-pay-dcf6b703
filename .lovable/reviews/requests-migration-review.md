# Complaint and refund request storage — for your approval

Approved by the owner and applied on 27 December 2026 as `drizzle/migrations/0006_create_complaint_refund_storage.sql`. It adds three new, empty tables. It does not touch `registrations`, `profiles`, `enrollments`, `payments` or `user_roles`, their records, or their access rules.

Before approving, please open More → Database → Manage → Backups and check that a recent backup exists (the last one you reported was 25 December 2026, 16:47:23 UTC).

## What it adds

- `grievances` — one row per complaint: reference number, name, registered email, category, description, status, internal notes, resolution date.
- `refund_requests` — one row per refund request: reference number, name, registered email, course name, payment reference, reason, additional explanation, status, internal notes, resolution date.
- `request_audit_log` — one row each time a request is created or its status changes (which request, old and new status, who, when). It holds no complaint text or payment details.

## Who can read or change them

- The public website (signed-out visitors) — no access at all.
- Signed-in accounts — no access at all.
- Only the website's own server code, after it has checked the form (and, for viewing, checked that the person is an authorised administrator).

## Exact SQL

```sql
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
```

## Rollback

```sql
DROP TABLE public.request_audit_log;
DROP TABLE public.refund_requests;
DROP TABLE public.grievances;
```

Limitation: rollback permanently deletes any complaints, refund requests and log entries stored by then. It needs your separate approval, and the forms must be removed from the pages first.

## Not part of this change

The earlier held change (consent columns, payment review table, sign-up function lock) stays on hold and is not included here.

## Management choice

The owner selected Lovable Cloud backend view only on 27 December 2026. No administrator page or sign-in flow is requested. The table editor can manage status, internal notes and resolution dates. Audit recording is not automatic: this migration creates storage only; audit writes still require implementation.

## Verification after application

- All three new tables are empty.
- All 12 live access-rule checks in `src/test/request-storage.security.sql` passed: RLS enabled, no client policies, no anonymous or authenticated privileges, and full server-role request access.
- Before and after counts match: registrations 9, profiles 2, enrollments 0, payments 0, user_roles 0. The nine existing policy definitions match the pre-migration read.
- Full suite: 62 tests passed; latest build entry is clean.
- Independent review: clean, no critical or high findings.
- No form, payment or production publication changes were made in this storage step. New forms and audit-writing behaviour remain to be implemented; manual table-editor changes do not automatically create audit entries.
