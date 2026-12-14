-- Secure public registration RPC for the join popup.
-- Run in Supabase SQL Editor.

CREATE OR REPLACE FUNCTION public.submit_campaign_registration(payload jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  registration_id uuid;
  delivery_type text;
BEGIN
  delivery_type := trim(payload->>'delivery_type');

  IF char_length(trim(payload->>'full_name')) < 2 THEN
    RAISE EXCEPTION 'Full name is required';
  END IF;

  IF (payload->>'email') IS NULL OR trim(payload->>'email') <> lower(trim(payload->>'email')) THEN
    RAISE EXCEPTION 'A valid email is required';
  END IF;

  IF (payload->>'monthly_amount_kobo')::bigint < 100000 THEN
    RAISE EXCEPTION 'The minimum monthly contribution is 100000 kobo';
  END IF;

  IF delivery_type = 'digital' AND nullif(trim(payload->>'delivery_email'), '') IS NULL THEN
    RAISE EXCEPTION 'Digital comic email is required';
  END IF;

  IF delivery_type = 'house' AND (
    nullif(trim(payload->>'house_address'), '') IS NULL
    OR nullif(trim(payload->>'city'), '') IS NULL
    OR nullif(trim(payload->>'state'), '') IS NULL
  ) THEN
    RAISE EXCEPTION 'Physical delivery address, city and state are required';
  END IF;

  INSERT INTO public.campaign_registrations (
    full_name,
    email,
    phone,
    country,
    monthly_amount_kobo,
    delivery_type,
    delivery_email,
    house_address,
    city,
    state,
    terms_accepted,
    status
  ) VALUES (
    trim(payload->>'full_name'),
    lower(trim(payload->>'email')),
    nullif(trim(payload->>'phone'), ''),
    coalesce(nullif(trim(payload->>'country'), ''), 'Nigeria'),
    (payload->>'monthly_amount_kobo')::bigint,
    delivery_type,
    CASE WHEN delivery_type = 'digital' THEN lower(trim(payload->>'delivery_email')) ELSE NULL END,
    CASE WHEN delivery_type = 'house' THEN trim(payload->>'house_address') ELSE NULL END,
    CASE WHEN delivery_type = 'house' THEN trim(payload->>'city') ELSE NULL END,
    CASE WHEN delivery_type = 'house' THEN trim(payload->>'state') ELSE NULL END,
    true,
    'pending'
  )
  RETURNING id INTO registration_id;

  RETURN registration_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_campaign_registration(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_campaign_registration(jsonb) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
