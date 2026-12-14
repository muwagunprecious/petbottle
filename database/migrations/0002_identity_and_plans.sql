-- 0002_identity_and_plans.sql

CREATE TABLE profiles (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id            uuid UNIQUE,
  full_name               varchar(120) NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
  email                   varchar(254) NOT NULL UNIQUE CHECK (email = lower(email) AND position('@' in email) > 1),
  phone                   varchar(20) CHECK (phone IS NULL OR phone ~ '^\+?[0-9]{7,15}$'),
  country                 varchar(80),
  role                    varchar(20) NOT NULL DEFAULT 'subscriber'
                            CHECK (role IN ('subscriber', 'admin', 'finance_admin', 'super_admin')),
  paystack_customer_code  varchar(64),
  terms_accepted_at       timestamptz,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX profiles_role_idx ON profiles (role) WHERE role <> 'subscriber';
CREATE INDEX profiles_full_name_trgm_fallback_idx ON profiles (lower(full_name) varchar_pattern_ops);
CREATE INDEX profiles_created_at_idx ON profiles (created_at DESC);

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE TABLE subscription_plans (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             varchar(40) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  name             varchar(80) NOT NULL,
  description      text NOT NULL DEFAULT '',
  -- Minor units (kobo). NULL only for the custom plan.
  monthly_amount   bigint CHECK (monthly_amount IS NULL OR monthly_amount >= 100000),
  is_custom        boolean NOT NULL DEFAULT false,
  currency         varchar(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  duration_months  integer NOT NULL DEFAULT 12 CHECK (duration_months = 12),
  active           boolean NOT NULL DEFAULT true,
  sort_order       integer NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT subscription_plans_amount_required CHECK (is_custom OR monthly_amount IS NOT NULL)
);

CREATE TRIGGER subscription_plans_updated_at BEFORE UPDATE ON subscription_plans
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

-- Initial plans (reference data — part of the schema so the DB can be rebuilt from migrations).
INSERT INTO subscription_plans (slug, name, description, monthly_amount, is_custom, sort_order) VALUES
  ('reader',          'Reader',          'Back the comic book with the minimum monthly contribution.',            100000, false, 1),
  ('story-supporter', 'Story Supporter', 'Carry the story further and help fund more PET-bottle classrooms.',      250000, false, 2),
  ('movement-patron', 'Movement Patron', 'Power the movement across all 36 states with a larger contribution.',    500000, false, 3),
  ('custom',          'Custom',          'Choose your own monthly contribution of ₦1,000 or more.',                NULL,   true,  4)
ON CONFLICT (slug) DO NOTHING;
