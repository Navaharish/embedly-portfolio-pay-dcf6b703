-- Read-only live regression checks. Every returned pass value must be true.
-- Run through the Lovable Cloud read-query tool; never inserts student fixtures.
WITH expected(table_name) AS (
  VALUES ('grievances'), ('refund_requests'), ('request_audit_log')
), tables AS (
  SELECT e.table_name, c.oid, c.relrowsecurity
  FROM expected e
  LEFT JOIN pg_namespace n ON n.nspname = 'public'
  LEFT JOIN pg_class c ON c.relnamespace = n.oid AND c.relname = e.table_name AND c.relkind = 'r'
)
SELECT table_name, 'RLS enabled with no client policies' AS rule,
  coalesce(relrowsecurity AND NOT EXISTS (
    SELECT 1 FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = tables.table_name
  ), false) AS pass
FROM tables
UNION ALL
SELECT table_name, 'Anonymous visitors cannot read or write',
  coalesce(NOT has_table_privilege('anon', oid, 'SELECT,INSERT,UPDATE,DELETE'), false)
FROM tables
UNION ALL
SELECT table_name, 'Signed-in accounts cannot read or write',
  coalesce(NOT has_table_privilege('authenticated', oid, 'SELECT,INSERT,UPDATE,DELETE'), false)
FROM tables
UNION ALL
SELECT table_name, 'Server role can manage requests',
  coalesce(has_table_privilege('service_role', oid, 'SELECT')
    AND has_table_privilege('service_role', oid, 'INSERT')
    AND has_table_privilege('service_role', oid, 'UPDATE')
    AND has_table_privilege('service_role', oid, 'DELETE'), false)
FROM tables
ORDER BY table_name, rule;
