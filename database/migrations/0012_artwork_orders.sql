-- 0012_artwork_orders.sql
-- Framed portrait acquisitions from the Gallery Wall with physical house delivery.

CREATE TABLE IF NOT EXISTS public.artwork_orders (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id         varchar(60) NOT NULL,
  artwork_title      varchar(160) NOT NULL,
  artwork_image      text NOT NULL,
  price_kobo         bigint NOT NULL CHECK (price_kobo >= 100000),
  currency           varchar(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  buyer_name         varchar(120) NOT NULL CHECK (char_length(btrim(buyer_name)) >= 2),
  buyer_email        varchar(254) NOT NULL CHECK (buyer_email = lower(buyer_email)),
  buyer_phone        varchar(24) NOT NULL CHECK (char_length(btrim(buyer_phone)) >= 7),
  house_address      text NOT NULL CHECK (char_length(btrim(house_address)) >= 5),
  city               varchar(120) NOT NULL CHECK (char_length(btrim(city)) >= 2),
  state              varchar(60) NOT NULL CHECK (char_length(btrim(state)) >= 2),
  payment_reference  varchar(100) UNIQUE,
  status             varchar(20) NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'failed')),
  paid_at            timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS artwork_orders_created_idx ON public.artwork_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS artwork_orders_status_idx ON public.artwork_orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS artwork_orders_email_idx ON public.artwork_orders (lower(buyer_email));

DROP TRIGGER IF EXISTS artwork_orders_updated_at ON public.artwork_orders;
CREATE TRIGGER artwork_orders_updated_at BEFORE UPDATE ON public.artwork_orders
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

ALTER TABLE public.artwork_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.artwork_orders FROM anon, authenticated;
GRANT SELECT ON public.artwork_orders TO authenticated;

DROP POLICY IF EXISTS artwork_orders_admin_read ON public.artwork_orders;
CREATE POLICY artwork_orders_admin_read
  ON public.artwork_orders FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.auth_user_id = auth.uid()
      AND p.role IN ('admin', 'finance_admin', 'super_admin')
  ));

CREATE OR REPLACE FUNCTION public.confirm_artwork_order(
  p_order_id uuid,
  p_reference text,
  p_amount_kobo bigint
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  o public.artwork_orders%ROWTYPE;
BEGIN
  SELECT * INTO o FROM public.artwork_orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Artwork order not found'; END IF;
  IF o.status IN ('confirmed', 'shipped', 'delivered') THEN
    RETURN jsonb_build_object('already_confirmed', true, 'order_id', o.id);
  END IF;
  IF p_amount_kobo < o.price_kobo THEN
    RAISE EXCEPTION 'Amount paid is less than the artwork price';
  END IF;

  UPDATE public.artwork_orders
     SET status = 'confirmed',
         payment_reference = p_reference,
         paid_at = coalesce(paid_at, now())
   WHERE id = p_order_id
   RETURNING * INTO o;

  RETURN jsonb_build_object('already_confirmed', false, 'order_id', o.id);
END;
$$;

REVOKE ALL ON FUNCTION public.confirm_artwork_order(uuid, text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_artwork_order(uuid, text, bigint) TO service_role;

NOTIFY pgrst, 'reload schema';
