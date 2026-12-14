-- Run this in Supabase SQL Editor if public registration inserts are denied.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT INSERT ON TABLE public.campaign_registrations TO anon, authenticated;
GRANT SELECT ON TABLE public.campaign_registrations TO authenticated;

ALTER TABLE public.campaign_registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS campaign_registrations_public_insert ON public.campaign_registrations;
CREATE POLICY campaign_registrations_public_insert
ON public.campaign_registrations
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
NOTIFY pgrst, 'reload config';
