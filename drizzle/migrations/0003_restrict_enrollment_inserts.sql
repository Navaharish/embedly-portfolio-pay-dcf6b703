drop policy if exists "enrollments_insert_own" on public.enrollments;
revoke insert on table public.enrollments from authenticated;