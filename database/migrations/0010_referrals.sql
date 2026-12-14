-- 0010_referrals.sql
-- Pay -> get a unique referral link -> refer N paying people -> unlock the
-- Guinness World Record access email. Everything is stored in Supabase/Postgres.
--
-- Rules (change them in referral_settings, not in code):
--   * A registration is "paid" when status = 'confirmed'. That only happens via
--     confirm_registration_payment() (service_role, after server-side Paystack
--     verification) or an admin manually setting status.
--   * A referral counts only when the referred person has PAID, and each
--     distinct referred email counts once (no self-referral, no repeat emails).
--   * When the count reaches required_referrals the referrer's access_granted_at
--     is set and a row is queued in access_email_outbox for sending.

-- ---------------------------------------------------------------- settings
CREATE TABLE IF NOT EXISTS referral_settings (
  id                  boolean PRIMARY KEY DEFAULT true CHECK (id),
  required_referrals  integer NOT NULL DEFAULT 3 CHECK (required_referrals >= 1),
  updated_at          timestamptz NOT NULL DEFAULT now()
);
INSERT INTO referral_settings (id) VALUES (true) ON CONFLICT DO NOTHING;
ALTER TABLE referral_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON referral_settings FROM anon, authenticated;

-- --------------------------------------------------------- registration cols
ALTER TABLE campaign_registrations
  ADD COLUMN IF NOT EXISTS payment_reference  varchar(100),
  ADD COLUMN IF NOT EXISTS amount_paid_kobo   bigint CHECK (amount_paid_kobo IS NULL OR amount_paid_kobo > 0),
  ADD COLUMN IF NOT EXISTS paid_at            timestamptz,
  ADD COLUMN IF NOT EXISTS referral_code      varchar(12),
  ADD COLUMN IF NOT EXISTS referred_by_code   varchar(12),
  ADD COLUMN IF NOT EXISTS access_granted_at  timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS campaign_registrations_referral_code_uidx
  ON campaign_registrations (referral_code) WHERE referral_code IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS campaign_registrations_payment_ref_uidx
  ON campaign_registrations (payment_reference) WHERE payment_reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS campaign_registrations_referred_by_idx
  ON campaign_registrations (referred_by_code) WHERE referred_by_code IS NOT NULL;

-- Outbox for the "access" email. A worker / Edge Function sends and marks it.
CREATE TABLE IF NOT EXISTS access_email_outbox (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id  uuid NOT NULL UNIQUE REFERENCES campaign_registrations(id) ON DELETE CASCADE,
  to_email         varchar(254) NOT NULL,
  status           varchar(10) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts         integer NOT NULL DEFAULT 0,
  last_error       text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  sent_at          timestamptz
);
CREATE INDEX IF NOT EXISTS access_email_outbox_pending_idx ON access_email_outbox (created_at) WHERE status = 'pending';
ALTER TABLE access_email_outbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON access_email_outbox FROM anon, authenticated;

-- ------------------------------------------------------------ hardening
-- The public form goes through submit_campaign_registration() (SECURITY DEFINER).
-- Direct INSERT by anon would let anyone insert status='confirmed' rows or fake
-- referral codes, so remove it. Admins may only change `status` directly.
DROP POLICY IF EXISTS campaign_registrations_public_insert ON campaign_registrations;
REVOKE INSERT, UPDATE ON campaign_registrations FROM anon, authenticated;
GRANT UPDATE (status) ON campaign_registrations TO authenticated;
GRANT SELECT ON campaign_registrations TO authenticated;

-- ----------------------------------------------------------- helper funcs
CREATE OR REPLACE FUNCTION bb_new_referral_code() RETURNS varchar
LANGUAGE plpgsql AS $$
DECLARE c varchar;
BEGIN
  LOOP
    c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM campaign_registrations WHERE referral_code = c);
  END LOOP;
  RETURN c;
END $$;

CREATE OR REPLACE FUNCTION bb_qualified_referrals(p_code varchar) RETURNS integer
LANGUAGE sql STABLE AS $$
  SELECT count(DISTINCT lower(r.email))::int
    FROM campaign_registrations r
    JOIN campaign_registrations me ON me.referral_code = p_code
   WHERE r.referred_by_code = p_code
     AND r.status = 'confirmed'
     AND lower(r.email) <> lower(me.email)
     AND lower(r.email) <> lower(coalesce(me.delivery_email, ''))
$$;

CREATE OR REPLACE FUNCTION bb_refresh_referrer(p_code varchar) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  ref campaign_registrations%ROWTYPE;
  needed integer;
BEGIN
  SELECT * INTO ref FROM campaign_registrations WHERE referral_code = p_code FOR UPDATE;
  IF NOT FOUND OR ref.status <> 'confirmed' OR ref.access_granted_at IS NOT NULL THEN
    RETURN;
  END IF;
  SELECT required_referrals INTO needed FROM referral_settings WHERE id;
  IF bb_qualified_referrals(p_code) >= needed THEN
    UPDATE campaign_registrations SET access_granted_at = now() WHERE id = ref.id;
    INSERT INTO access_email_outbox (registration_id, to_email)
    VALUES (ref.id, coalesce(ref.delivery_email, ref.email))
    ON CONFLICT (registration_id) DO NOTHING;
  END IF;
END $$;

-- ---------------------------------------------------------------- triggers
CREATE OR REPLACE FUNCTION bb_registration_before() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'confirmed' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'confirmed') THEN
    NEW.paid_at := coalesce(NEW.paid_at, now());
    NEW.referral_code := coalesce(NEW.referral_code, bb_new_referral_code());
  END IF;
  IF TG_OP = 'UPDATE' THEN
    -- Immutable once set.
    IF OLD.referral_code IS NOT NULL AND NEW.referral_code IS DISTINCT FROM OLD.referral_code THEN
      RAISE EXCEPTION 'referral_code is immutable';
    END IF;
    IF OLD.referred_by_code IS DISTINCT FROM NEW.referred_by_code THEN
      RAISE EXCEPTION 'referred_by_code is immutable';
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS campaign_registrations_before ON campaign_registrations;
CREATE TRIGGER campaign_registrations_before
  BEFORE INSERT OR UPDATE ON campaign_registrations
  FOR EACH ROW EXECUTE FUNCTION bb_registration_before();

CREATE OR REPLACE FUNCTION bb_registration_after() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.referred_by_code IS NOT NULL THEN
    PERFORM bb_refresh_referrer(NEW.referred_by_code);
  END IF;
  -- A registration that is itself already paid may now qualify (e.g. admin confirmed it).
  IF NEW.referral_code IS NOT NULL THEN
    PERFORM bb_refresh_referrer(NEW.referral_code);
  END IF;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS campaign_registrations_after ON campaign_registrations;
CREATE TRIGGER campaign_registrations_after
  AFTER INSERT OR UPDATE OF status ON campaign_registrations
  FOR EACH ROW EXECUTE FUNCTION bb_registration_after();

-- --------------------------------------------------------------- public RPC
-- Replaces the version in SUPABASE_REGISTRATION_RPC.sql; adds referral support.
CREATE OR REPLACE FUNCTION public.submit_campaign_registration(payload jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  registration_id uuid;
  v_type text := trim(payload->>'delivery_type');
  v_email text := lower(trim(payload->>'email'));
  v_ref text := nullif(upper(trim(payload->>'referred_by_code')), '');
BEGIN
  IF char_length(trim(payload->>'full_name')) < 2 THEN RAISE EXCEPTION 'Full name is required'; END IF;
  IF v_email IS NULL OR v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'A valid email is required'; END IF;
  IF (payload->>'monthly_amount_kobo')::bigint < 100000 THEN RAISE EXCEPTION 'The minimum monthly contribution is 100000 kobo'; END IF;
  IF v_type NOT IN ('digital', 'house') THEN RAISE EXCEPTION 'Invalid delivery type'; END IF;
  IF v_type = 'digital' AND nullif(trim(payload->>'delivery_email'), '') IS NULL THEN RAISE EXCEPTION 'Digital comic email is required'; END IF;
  IF v_type = 'house' AND (nullif(trim(payload->>'house_address'), '') IS NULL
      OR nullif(trim(payload->>'city'), '') IS NULL OR nullif(trim(payload->>'state'), '') IS NULL) THEN
    RAISE EXCEPTION 'Physical delivery address, city and state are required';
  END IF;

  -- Keep the referral only if the code belongs to a PAID registration with a different email.
  IF v_ref IS NOT NULL AND NOT EXISTS (
       SELECT 1 FROM campaign_registrations
        WHERE referral_code = v_ref AND status = 'confirmed' AND lower(email) <> v_email) THEN
    v_ref := NULL;
  END IF;

  INSERT INTO campaign_registrations (
    full_name, email, phone, country, monthly_amount_kobo, delivery_type, delivery_email,
    house_address, city, state, terms_accepted, status, referred_by_code
  ) VALUES (
    trim(payload->>'full_name'), v_email, nullif(trim(payload->>'phone'), ''),
    coalesce(nullif(trim(payload->>'country'), ''), 'Nigeria'),
    (payload->>'monthly_amount_kobo')::bigint, v_type,
    CASE WHEN v_type = 'digital' THEN lower(trim(payload->>'delivery_email')) END,
    CASE WHEN v_type = 'house' THEN trim(payload->>'house_address') END,
    CASE WHEN v_type = 'house' THEN trim(payload->>'city') END,
    CASE WHEN v_type = 'house' THEN trim(payload->>'state') END,
    true, 'pending', v_ref
  ) RETURNING id INTO registration_id;
  RETURN registration_id;
END $$;
REVOKE ALL ON FUNCTION public.submit_campaign_registration(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_campaign_registration(jsonb) TO anon, authenticated;

-- Called ONLY by the server after it verified the transaction with Paystack.
CREATE OR REPLACE FUNCTION public.confirm_registration_payment(
  p_registration_id uuid, p_reference text, p_amount_kobo bigint)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r campaign_registrations%ROWTYPE;
BEGIN
  SELECT * INTO r FROM campaign_registrations WHERE id = p_registration_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Registration not found'; END IF;
  IF r.status = 'confirmed' THEN
    RETURN jsonb_build_object('already_confirmed', true, 'referral_code', r.referral_code);
  END IF;
  IF r.status = 'cancelled' THEN RAISE EXCEPTION 'Registration was cancelled'; END IF;
  IF p_amount_kobo < r.monthly_amount_kobo THEN RAISE EXCEPTION 'Amount paid is less than the first payment'; END IF;
  UPDATE campaign_registrations
     SET status = 'confirmed', payment_reference = p_reference, amount_paid_kobo = p_amount_kobo
   WHERE id = p_registration_id
   RETURNING * INTO r;
  RETURN jsonb_build_object('already_confirmed', false, 'referral_code', r.referral_code);
END $$;
REVOKE ALL ON FUNCTION public.confirm_registration_payment(uuid, text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_registration_payment(uuid, text, bigint) TO service_role;

-- Safe status for the payer's "my referral" page. The registration id (a random
-- UUID returned only to the person who registered) acts as the capability. No PII returned.
CREATE OR REPLACE FUNCTION public.get_referral_status(p_registration_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE r campaign_registrations%ROWTYPE; needed integer; q integer;
BEGIN
  SELECT * INTO r FROM campaign_registrations WHERE id = p_registration_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('found', false); END IF;
  SELECT required_referrals INTO needed FROM referral_settings WHERE id;
  IF r.status <> 'confirmed' THEN
    RETURN jsonb_build_object('found', true, 'paid', false, 'required', needed);
  END IF;
  q := bb_qualified_referrals(r.referral_code);
  RETURN jsonb_build_object(
    'found', true, 'paid', true,
    'referral_code', r.referral_code,
    'qualified', q, 'required', needed,
    'remaining', greatest(needed - q, 0),
    'access_granted', r.access_granted_at IS NOT NULL);
END $$;
REVOKE ALL ON FUNCTION public.get_referral_status(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_referral_status(uuid) TO anon, authenticated;

-- Lets the checkout page show "you were invited" without exposing data.
CREATE OR REPLACE FUNCTION public.is_valid_referral_code(p_code text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM campaign_registrations
                  WHERE referral_code = upper(trim(p_code)) AND status = 'confirmed')
$$;
REVOKE ALL ON FUNCTION public.is_valid_referral_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_valid_referral_code(text) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
