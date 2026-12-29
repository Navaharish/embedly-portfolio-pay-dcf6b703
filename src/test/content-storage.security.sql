-- Read-only live checks: all pass values must be true; no business fixtures.
WITH tables AS (
  SELECT c.oid, c.relname, c.relrowsecurity FROM pg_class c
  JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='public' AND c.relname IN ('content_drafts','content_publications')
), checks AS (
  SELECT relname, 'Row-level security enabled' AS rule, relrowsecurity AS pass FROM tables
  UNION ALL SELECT relname, 'Server can manage content',
    has_table_privilege('service_role',oid,'SELECT') AND has_table_privilege('service_role',oid,'INSERT')
    AND has_table_privilege('service_role',oid,'UPDATE') AND has_table_privilege('service_role',oid,'DELETE') FROM tables
  UNION ALL SELECT relname, 'Visitors cannot write',
    NOT has_table_privilege('anon',oid,'INSERT,UPDATE,DELETE') FROM tables
  UNION ALL SELECT relname, 'Only publications have anonymous read grants',
    has_table_privilege('anon',oid,'SELECT') = (relname='content_publications') FROM tables
  UNION ALL SELECT relname, 'All content writes require both verified email and admin role',
    (SELECT count(*)=3 AND bool_and(
      coalesce(p.qual,p.with_check) LIKE '%has_role%'
      AND coalesce(p.qual,p.with_check) LIKE '%admin@squaroots.com%'
      AND (p.cmd <> 'UPDATE' OR (p.with_check LIKE '%has_role%' AND p.with_check LIKE '%admin@squaroots.com%'))
    ) FROM pg_policies p WHERE p.schemaname='public' AND p.tablename=tables.relname AND p.cmd IN ('INSERT','UPDATE','DELETE')) FROM tables
  UNION ALL SELECT relname, 'Draft reads require verified email and admin role',
    (SELECT count(*)=1 AND bool_and(p.qual LIKE '%has_role%' AND p.qual LIKE '%admin@squaroots.com%' AND p.roles=ARRAY['authenticated']::name[])
    FROM pg_policies p WHERE p.schemaname='public' AND p.tablename=tables.relname AND p.cmd='SELECT')
    FROM tables WHERE relname='content_drafts'
)
SELECT * FROM checks ORDER BY relname, rule;
