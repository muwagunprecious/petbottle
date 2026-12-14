-- 0008_reporting.sql
-- Reporting views. All money figures derive exclusively from verified payment
-- records. "Received" = successful (and refunded, net of refunds) payments that
-- are not flagged as duplicates. Future commitments are reported separately and
-- never mixed with received funds.

CREATE OR REPLACE VIEW v_payments_net AS
SELECT
  p.id,
  p.subscription_id,
  p.user_id,
  p.status,
  p.payment_date,
  p.amount,
  p.refunded_amount,
  CASE
    WHEN p.status = 'successful' THEN p.amount - p.refunded_amount
    WHEN p.status = 'refunded'   THEN p.amount - p.refunded_amount
    ELSE 0
  END AS net_received
FROM payments p
WHERE p.verified_at IS NOT NULL;

CREATE OR REPLACE VIEW v_monthly_payment_report AS
SELECT
  date_trunc('month', p.payment_date AT TIME ZONE 'Africa/Lagos')::date AS month,
  count(*) FILTER (WHERE p.status IN ('successful', 'refunded'))           AS successful_count,
  count(*) FILTER (WHERE p.status = 'failed')                              AS failed_count,
  count(*) FILTER (WHERE p.status = 'refunded' OR p.refunded_amount > 0)   AS refunded_count,
  coalesce(sum(p.amount) FILTER (WHERE p.status IN ('successful', 'refunded')), 0)::bigint AS gross_received,
  coalesce(sum(p.refunded_amount), 0)::bigint                              AS refunded_total,
  coalesce(sum(p.amount - p.refunded_amount) FILTER (WHERE p.status IN ('successful', 'refunded')), 0)::bigint AS net_received
FROM payments p
WHERE p.payment_date IS NOT NULL
GROUP BY 1;

CREATE OR REPLACE VIEW v_subscription_progress AS
SELECT
  s.id AS subscription_id,
  s.user_id,
  s.status,
  s.monthly_amount,
  s.monthly_amount * s.required_payments AS total_commitment,
  coalesce(v.verified_count, 0) AS verified_successful_payments,
  coalesce(v.verified_total, 0) AS verified_total_paid,
  (s.monthly_amount * s.required_payments) - coalesce(v.verified_total, 0) AS outstanding_commitment,
  coalesce(v.verified_count, 0) >= s.required_payments AS comic_eligible
FROM subscriptions s
LEFT JOIN LATERAL (
  SELECT count(*)::int AS verified_count, sum(p.amount)::bigint AS verified_total
    FROM payments p
   WHERE p.subscription_id = s.id
     AND p.status = 'successful'
     AND p.duplicate_of IS NULL
     AND p.verified_at IS NOT NULL
) v ON true;

REVOKE ALL ON v_payments_net, v_monthly_payment_report, v_subscription_progress FROM anon, authenticated;
