-- 0009_campaign_registrations.sql
-- Public campaign leads collected from the join popup, with authenticated admin reads.

CREATE OR REPLACE FUNCTION bb_set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END
$$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE,
  full_name varchar(120) NOT NULL DEFAULT 'Supabase Subscriber',
  email varchar(254) NOT NULL UNIQUE,
  phone varchar(20),
  country varchar(80) NOT NULL DEFAULT 'Nigeria',
  role varchar(20) NOT NULL DEFAULT 'subscriber'
    CHECK (role IN ('subscriber', 'admin', 'finance_admin', 'super_admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT (id, full_name, email, phone, country, role, created_at, updated_at)
  ON public.profiles TO authenticated;
DROP POLICY IF EXISTS profiles_self_read ON public.profiles;
CREATE POLICY profiles_self_read ON public.profiles FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid());

CREATE TABLE IF NOT EXISTS campaign_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name varchar(120) NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
  email varchar(254) NOT NULL CHECK (email = lower(email)),
  phone varchar(20),
  country varchar(80) NOT NULL DEFAULT 'Nigeria',
  monthly_amount_kobo bigint NOT NULL CHECK (monthly_amount_kobo >= 100000),
  delivery_type varchar(10) NOT NULL CHECK (delivery_type IN ('digital', 'house')),
  delivery_email varchar(254),
  house_address text,
  city varchar(120),
  state varchar(40),
  terms_accepted boolean NOT NULL DEFAULT true,
  status varchar(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'contacted', 'confirmed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT campaign_registrations_delivery_check CHECK (
    (delivery_type = 'digital' AND delivery_email IS NOT NULL)
    OR
    (delivery_type = 'house' AND house_address IS NOT NULL AND city IS NOT NULL AND state IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS campaign_registrations_created_idx ON campaign_registrations (created_at DESC);
CREATE INDEX IF NOT EXISTS campaign_registrations_status_idx ON campaign_registrations (status, created_at DESC);
CREATE INDEX IF NOT EXISTS campaign_registrations_email_idx ON campaign_registrations (lower(email));

DROP TRIGGER IF EXISTS campaign_registrations_updated_at ON campaign_registrations;
CREATE TRIGGER campaign_registrations_updated_at BEFORE UPDATE ON campaign_registrations
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

ALTER TABLE campaign_registrations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON campaign_registrations FROM anon, authenticated;
GRANT INSERT ON campaign_registrations TO anon, authenticated;
GRANT SELECT ON campaign_registrations TO authenticated;

DROP POLICY IF EXISTS campaign_registrations_public_insert ON campaign_registrations;
CREATE POLICY campaign_registrations_public_insert
  ON campaign_registrations FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS campaign_registrations_admin_read ON campaign_registrations;
CREATE POLICY campaign_registrations_admin_read
  ON campaign_registrations FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.auth_user_id = auth.uid()
      AND p.role IN ('admin', 'finance_admin', 'super_admin')
  ));

DROP POLICY IF EXISTS campaign_registrations_admin_update ON campaign_registrations;
CREATE POLICY campaign_registrations_admin_update
  ON campaign_registrations FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.auth_user_id = auth.uid()
      AND p.role IN ('admin', 'finance_admin', 'super_admin')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.auth_user_id = auth.uid()
      AND p.role IN ('admin', 'finance_admin', 'super_admin')
  ));

-- Sync Supabase Auth users into application profiles.
CREATE OR REPLACE FUNCTION bb_handle_auth_user_created() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth
AS $$
BEGIN
  INSERT INTO public.profiles (auth_user_id, full_name, email, phone, country, role)
  VALUES (
    NEW.id,
    coalesce(nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''), 'Supabase Subscriber'),
    lower(NEW.email),
    nullif(trim(NEW.raw_user_meta_data->>'phone'), ''),
    coalesce(nullif(trim(NEW.raw_user_meta_data->>'country'), ''), 'Nigeria'),
    'subscriber'
  )
  ON CONFLICT (auth_user_id) DO UPDATE SET
    email = excluded.email,
    updated_at = now();
  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS bb_auth_user_created ON auth.users;
CREATE TRIGGER bb_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION bb_handle_auth_user_created();

INSERT INTO public.profiles (auth_user_id, full_name, email, country, role)
SELECT
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'), ''), 'Supabase Subscriber'),
  lower(u.email),
  coalesce(nullif(trim(u.raw_user_meta_data->>'country'), ''), 'Nigeria'),
  'subscriber'
FROM auth.users u
ON CONFLICT (auth_user_id) DO UPDATE SET
  email = excluded.email,
  updated_at = now();
