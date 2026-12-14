-- 0003_subscriptions_and_payments.sql
-- Financial core. Design principles:
--   * Amounts are bigint minor units (kobo).
--   * payments rows can never be deleted; financial columns can never change;
--     status changes must follow the allowed state machine.
--   * Every payment status change is mirrored into the append-only payment_ledger.
--   * subscriptions.completed_payments / total_paid are DERIVED from verified
--     payments by trigger and cannot be written directly by application code.

CREATE TABLE payment_authorizations (
  id                         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                    uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  provider                   varchar(20) NOT NULL CHECK (provider IN ('paystack', 'flutterwave')),
  -- Provider token for recurring charges, AES-256-GCM encrypted by the app.
  -- Card numbers/CVV are NEVER received or stored.
  authorization_code_enc     text NOT NULL,
  signature                  varchar(128) NOT NULL,
  last4                      varchar(4),
  card_type                  varchar(40),
  bank                       varchar(120),
  channel                    varchar(40),
  exp_month                  smallint CHECK (exp_month BETWEEN 1 AND 12),
  exp_year                   smallint CHECK (exp_year BETWEEN 2000 AND 2200),
  reusable                   boolean NOT NULL DEFAULT false,
  revoked_at                 timestamptz,
  created_at                 timestamptz NOT NULL DEFAULT now(),
  updated_at                 timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, provider, signature)
);

CREATE TRIGGER payment_authorizations_updated_at BEFORE UPDATE ON payment_authorizations
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE TABLE subscriptions (
  id                               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                          uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  plan_id                          uuid NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
  monthly_amount                   bigint NOT NULL CHECK (monthly_amount >= 100000 AND monthly_amount % 100 = 0),
  currency                         varchar(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  payment_provider                 varchar(20) NOT NULL DEFAULT 'paystack' CHECK (payment_provider IN ('paystack', 'flutterwave')),
  provider_subscription_reference  varchar(120),
  provider_customer_reference      varchar(120),
  authorization_id                 uuid REFERENCES payment_authorizations(id) ON DELETE RESTRICT,
  status                           varchar(20) NOT NULL DEFAULT 'pending'
                                     CHECK (status IN ('pending','active','past_due','paused','cancelled','completed','failed')),
  start_date                       timestamptz,
  next_payment_date                timestamptz,
  completed_payments               integer NOT NULL DEFAULT 0 CHECK (completed_payments BETWEEN 0 AND 12),
  required_payments                integer NOT NULL DEFAULT 12 CHECK (required_payments = 12),
  total_paid                       bigint NOT NULL DEFAULT 0 CHECK (total_paid >= 0),
  cycle_attempts                   integer NOT NULL DEFAULT 0 CHECK (cycle_attempts >= 0),
  last_charge_attempt_at           timestamptz,
  past_due_since                   timestamptz,
  idempotency_key                  uuid NOT NULL,
  cancel_reason                    varchar(500),
  cancelled_at                     timestamptz,
  completed_at                     timestamptz,
  created_at                       timestamptz NOT NULL DEFAULT now(),
  updated_at                       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT subscriptions_idempotency UNIQUE (user_id, idempotency_key),
  CONSTRAINT subscriptions_completed_consistency CHECK ((status = 'completed') = (completed_at IS NOT NULL)),
  CONSTRAINT subscriptions_cancelled_consistency CHECK (status <> 'cancelled' OR cancelled_at IS NOT NULL)
);

CREATE INDEX subscriptions_user_id_idx ON subscriptions (user_id, created_at DESC);
CREATE INDEX subscriptions_status_idx ON subscriptions (status);
CREATE INDEX subscriptions_plan_id_idx ON subscriptions (plan_id);
-- Billing scheduler scan: only billable rows, ordered by due date.
CREATE INDEX subscriptions_billing_due_idx ON subscriptions (next_payment_date)
  WHERE status IN ('active', 'past_due');
CREATE UNIQUE INDEX subscriptions_provider_ref_uidx ON subscriptions (payment_provider, provider_subscription_reference)
  WHERE provider_subscription_reference IS NOT NULL;

CREATE TRIGGER subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

-- Derived counters may only change through bb_recompute_subscription().
CREATE OR REPLACE FUNCTION bb_guard_subscription_counters() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF (NEW.completed_payments IS DISTINCT FROM OLD.completed_payments
      OR NEW.total_paid IS DISTINCT FROM OLD.total_paid)
     AND coalesce(current_setting('bb.recompute', true), '') <> 'on' THEN
    RAISE EXCEPTION 'completed_payments and total_paid are derived from verified payments and cannot be set directly'
      USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF NEW.monthly_amount IS DISTINCT FROM OLD.monthly_amount AND OLD.status <> 'pending' THEN
    RAISE EXCEPTION 'monthly_amount is immutable once a subscription has started'
      USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'subscription ownership is immutable' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER subscriptions_guard_counters BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION bb_guard_subscription_counters();

CREATE TABLE payments (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id           uuid NOT NULL REFERENCES subscriptions(id) ON DELETE RESTRICT,
  user_id                   uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  provider_reference        varchar(100) NOT NULL UNIQUE,
  provider                  varchar(20) NOT NULL CHECK (provider IN ('paystack', 'flutterwave')),
  provider_transaction_id   varchar(64),
  amount                    bigint NOT NULL CHECK (amount > 0),
  currency                  varchar(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  status                    varchar(20) NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending', 'successful', 'failed', 'refunded')),
  payment_type              varchar(20) NOT NULL CHECK (payment_type IN ('initial', 'recurring', 'retry', 'manual_retry')),
  billing_cycle             integer NOT NULL CHECK (billing_cycle BETWEEN 1 AND 12),
  attempt                   integer NOT NULL DEFAULT 1 CHECK (attempt >= 1),
  channel                   varchar(40),
  payment_date              timestamptz,
  verified_at               timestamptz,
  failure_reason            varchar(500),
  -- Set when a second successful charge arrives for an already-paid cycle.
  duplicate_of              uuid REFERENCES payments(id),
  refunded_amount           bigint NOT NULL DEFAULT 0 CHECK (refunded_amount >= 0),
  refunded_at               timestamptz,
  raw_provider_reference    jsonb,
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payments_refund_le_amount CHECK (refunded_amount <= amount),
  CONSTRAINT payments_verified_success CHECK (status NOT IN ('successful', 'refunded') OR verified_at IS NOT NULL)
);

CREATE INDEX payments_subscription_id_idx ON payments (subscription_id, billing_cycle);
CREATE INDEX payments_user_id_idx ON payments (user_id, created_at DESC);
CREATE INDEX payments_payment_date_idx ON payments (payment_date DESC) WHERE payment_date IS NOT NULL;
CREATE INDEX payments_status_idx ON payments (status, created_at DESC);
-- At most one counted successful payment per billing cycle.
CREATE UNIQUE INDEX payments_one_success_per_cycle_uidx ON payments (subscription_id, billing_cycle)
  WHERE status = 'successful' AND duplicate_of IS NULL;

CREATE TRIGGER payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE OR REPLACE FUNCTION bb_guard_payment_update() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.subscription_id IS DISTINCT FROM OLD.subscription_id
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.provider_reference IS DISTINCT FROM OLD.provider_reference
     OR NEW.provider IS DISTINCT FROM OLD.provider
     OR NEW.amount IS DISTINCT FROM OLD.amount
     OR NEW.currency IS DISTINCT FROM OLD.currency
     OR NEW.billing_cycle IS DISTINCT FROM OLD.billing_cycle
     OR NEW.payment_type IS DISTINCT FROM OLD.payment_type
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Financial fields of payment % are immutable', OLD.id
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF OLD.status IN ('successful', 'refunded') AND NEW.verified_at IS DISTINCT FROM OLD.verified_at THEN
    RAISE EXCEPTION 'verified_at of a confirmed payment is immutable' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF OLD.duplicate_of IS NOT NULL AND NEW.duplicate_of IS DISTINCT FROM OLD.duplicate_of THEN
    RAISE EXCEPTION 'duplicate_of is immutable once set' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF NEW.refunded_amount < OLD.refunded_amount THEN
    RAISE EXCEPTION 'refunded_amount can only increase' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status AND NOT (
       (OLD.status = 'pending'    AND NEW.status IN ('successful', 'failed')) OR
       (OLD.status = 'failed'     AND NEW.status = 'successful') OR
       (OLD.status = 'successful' AND NEW.status = 'refunded')
     ) THEN
    RAISE EXCEPTION 'Illegal payment status transition % -> %', OLD.status, NEW.status
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER payments_guard_update BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION bb_guard_payment_update();

CREATE TRIGGER payments_no_delete BEFORE DELETE ON payments
  FOR EACH ROW EXECUTE FUNCTION bb_forbid_mutation();

-- Append-only financial history.
CREATE TABLE payment_ledger (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  payment_id       uuid NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
  subscription_id  uuid NOT NULL,
  from_status      varchar(20),
  to_status        varchar(20) NOT NULL,
  amount           bigint NOT NULL,
  refunded_amount  bigint NOT NULL DEFAULT 0,
  source           varchar(60),
  occurred_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX payment_ledger_payment_idx ON payment_ledger (payment_id, occurred_at);
CREATE INDEX payment_ledger_occurred_idx ON payment_ledger (occurred_at DESC);

CREATE TRIGGER payment_ledger_append_only BEFORE UPDATE OR DELETE ON payment_ledger
  FOR EACH ROW EXECUTE FUNCTION bb_forbid_mutation();

CREATE OR REPLACE FUNCTION bb_recompute_subscription(p_subscription_id uuid) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('bb.recompute', 'on', true);
  UPDATE subscriptions s
     SET completed_payments = agg.cnt,
         total_paid = agg.total
    FROM (
      SELECT count(*)::int AS cnt, coalesce(sum(amount), 0)::bigint AS total
        FROM payments
       WHERE subscription_id = p_subscription_id
         AND status = 'successful'
         AND duplicate_of IS NULL
    ) agg
   WHERE s.id = p_subscription_id
     AND (s.completed_payments IS DISTINCT FROM agg.cnt OR s.total_paid IS DISTINCT FROM agg.total);
  PERFORM set_config('bb.recompute', 'off', true);
END
$$;

CREATE OR REPLACE FUNCTION bb_payment_after_write() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status OR NEW.refunded_amount IS DISTINCT FROM OLD.refunded_amount THEN
    INSERT INTO payment_ledger (payment_id, subscription_id, from_status, to_status, amount, refunded_amount, source)
    VALUES (
      NEW.id, NEW.subscription_id,
      CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE OLD.status END,
      NEW.status, NEW.amount, NEW.refunded_amount,
      nullif(current_setting('bb.source', true), '')
    );
    PERFORM bb_recompute_subscription(NEW.subscription_id);
  END IF;
  RETURN NULL;
END
$$;

CREATE TRIGGER payments_after_write AFTER INSERT OR UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION bb_payment_after_write();

CREATE TABLE payment_webhook_events (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider           varchar(20) NOT NULL CHECK (provider IN ('paystack', 'flutterwave')),
  event_reference    varchar(200) NOT NULL,
  event_type         varchar(80) NOT NULL,
  payload            jsonb NOT NULL,
  processing_status  varchar(20) NOT NULL DEFAULT 'received'
                       CHECK (processing_status IN ('received', 'processing', 'processed', 'ignored', 'failed')),
  attempts           integer NOT NULL DEFAULT 0,
  last_error         text,
  processed_at       timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payment_webhook_events_unique UNIQUE (provider, event_reference)
);

CREATE INDEX payment_webhook_events_status_idx ON payment_webhook_events (processing_status, created_at)
  WHERE processing_status IN ('received', 'failed', 'processing');
CREATE INDEX payment_webhook_events_ref_idx ON payment_webhook_events (event_reference);
