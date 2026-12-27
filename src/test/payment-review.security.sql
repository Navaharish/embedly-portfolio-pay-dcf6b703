-- Read-only security checks after the approved migration. No test student writes.
SELECT 'Payment review is server-only' AS rule,
  (SELECT relrowsecurity FROM pg_class WHERE oid='public.payment_reviews'::regclass)
  AND NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='payment_reviews')
  AND NOT has_table_privilege('anon','public.payment_reviews','SELECT,INSERT,UPDATE,DELETE')
  AND NOT has_table_privilege('authenticated','public.payment_reviews','SELECT,INSERT,UPDATE,DELETE')
  AND has_table_privilege('service_role','public.payment_reviews','SELECT,INSERT,UPDATE,DELETE') AS pass
UNION ALL
SELECT 'Unused sign-up function cannot be called by client roles',
  NOT has_function_privilege('anon','public.handle_new_user()','EXECUTE')
  AND NOT has_function_privilege('authenticated','public.handle_new_user()','EXECUTE')
UNION ALL
SELECT 'Payment-review deduplication has a unique key', EXISTS (
  SELECT 1 FROM pg_constraint WHERE conrelid='public.payment_reviews'::regclass
  AND contype='u' AND pg_get_constraintdef(oid)='UNIQUE (razorpay_payment_id)'
)
UNION ALL
SELECT 'Refund-note deduplication has a unique key', EXISTS (
  SELECT 1 FROM pg_constraint WHERE conrelid='public.refund_requests'::regclass
  AND contype='u' AND pg_get_constraintdef(oid)='UNIQUE (reference)'
);
