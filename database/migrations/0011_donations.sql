-- 0011_donations.sql
-- One-off donations collected from /donate (name, email, amount -> Paystack).

CREATE TABLE IF NOT EXISTS public.donations (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name          varchar(120) NOT NULL CHECK (char_length(btrim(full_name)) >= 2),
  email              varchar(254) NOT NULL CHECK (email = lower(email)),
  amount_kobo        bigint NOT NULL CHECK (amount_kobo >= 10000),
  currency           varchar(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  payment_reference  varchar(100) UNIQUE,
  status             varchar(20) NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending', 'confirmed', 'failed')),
  paid_at            timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS donations_created_idx ON public.donations (created_at DESC);
CREATE INDEX IF NOT EXISTS donations_status_idx ON public.donations (status, created_at DESC);
CREATE INDEX IF NOT EXISTS donations_email_idx ON public.donations (lower(email));

DROP TRIGGER IF EXISTS donations_updated_at ON public.donations;
CREATE TRIGGER donations_updated_at BEFORE UPDATE ON public.donations
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.donations FROM anon, authenticated;
GRANT SELECT ON public.donations TO authenticated;

DROP POLICY IF EXISTS donations_admin_read ON public.donations;
CREATE POLICY donations_admin_read
  ON public.donations FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.auth_user_id = auth.uid()
      AND p.role IN ('admin', 'finance_admin', 'super_admin')
  ));

-- Server-only confirmation called after Paystack verification or webhook.
CREATE OR REPLACE FUNCTION public.confirm_donation_payment(
  p_donation_id uuid,
  p_reference text,
  p_amount_kobo bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  d public.donations%ROWTYPE;
BEGIN
  SELECT * INTO d FROM public.donations WHERE id = p_donation_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Donation not found'; END IF;
  IF d.status = 'confirmed' THEN
    RETURN jsonb_build_object('already_confirmed', true, 'donation_id', d.id);
  END IF;
  IF p_amount_kobo < d.amount_kobo THEN
    RAISE EXCEPTION 'Amount paid is less than the donation amount';
  END IF;

  UPDATE public.donations
     SET status = 'confirmed',
         payment_reference = p_reference,
         paid_at = coalesce(paid_at, now())
   WHERE id = p_donation_id
   RETURNING * INTO d;

  RETURN jsonb_build_object('already_confirmed', false, 'donation_id', d.id);
END;
$$;

REVOKE ALL ON FUNCTION public.confirm_donation_payment(uuid, text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_donation_payment(uuid, text, bigint) TO service_role;

NOTIFY pgrst, 'reload schema';
