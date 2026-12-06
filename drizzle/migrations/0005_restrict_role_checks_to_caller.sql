CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE _user_id = (SELECT auth.uid())
      AND user_id = _user_id
      AND role = _role
  );
$$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE roles && ARRAY['public', 'anon']::name[]
      AND concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\('
  ) THEN
    RAISE EXCEPTION 'Role-checking policies must apply only to authenticated callers';
  END IF;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Transactional regression checks, also maintained in src/test/has-role.security.sql.
DO $test$
DECLARE
  fixture_user uuid;
  other_user uuid := gen_random_uuid();
  denied boolean := false;
BEGIN
  IF has_function_privilege('anon', 'public.has_role(uuid,public.app_role)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous callers must not execute role checks';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.has_role(uuid,public.app_role)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Authenticated self-role checks must remain available';
  END IF;
  SELECT id INTO fixture_user FROM auth.users ORDER BY id LIMIT 1;
  IF fixture_user IS NULL THEN
    RAISE EXCEPTION 'Role security regression requires an existing test account';
  END IF;
  BEGIN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (fixture_user, 'admin') ON CONFLICT (user_id, role) DO NOTHING;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', fixture_user, 'role', 'authenticated')::text, true);
    PERFORM set_config('request.jwt.claim.sub', fixture_user::text, true);
    SET LOCAL ROLE authenticated;
    IF public.has_role(fixture_user, 'admin') IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'An administrator must be able to check their own role';
    END IF;
    IF public.has_role(fixture_user, 'student') IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'A self-role check must not invent unassigned roles';
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', other_user, 'role', 'authenticated')::text, true);
    PERFORM set_config('request.jwt.claim.sub', other_user::text, true);
    IF public.has_role(fixture_user, 'admin') IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'A signed-in caller must not discover another account''s assigned role';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('request.jwt.claim.sub', '', true);
    IF public.has_role(fixture_user, 'admin') IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'Missing identity must never reveal an assigned role';
    END IF;
    RESET ROLE;
    SET LOCAL ROLE anon;
    BEGIN
      PERFORM public.has_role(fixture_user, 'admin');
    EXCEPTION WHEN insufficient_privilege THEN
      denied := true;
    END;
    RESET ROLE;
    IF NOT denied THEN
      RAISE EXCEPTION 'Anonymous role lookup must be rejected';
    END IF;
    RAISE SQLSTATE 'ZX001' USING MESSAGE = 'Role security checks passed';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN
    RAISE NOTICE 'PASS: own assigned role, unassigned role, other account, missing identity, anonymous denial';
  END;
END;
$test$;