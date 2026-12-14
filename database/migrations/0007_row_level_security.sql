-- 0007_row_level_security.sql
-- Defence in depth for Supabase's auto-generated Data API (PostgREST), which is
-- reachable with the public anon key. The application server connects with the
-- database owner role through the pooler and enforces authorisation in code;
-- these policies guarantee that even a leaked anon key or a forged client
-- request can never read another person's data or write anything at all.

-- Start from zero privileges for API roles.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated;

CREATE OR REPLACE FUNCTION bb_current_profile_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$ SELECT id FROM profiles WHERE auth_user_id = auth.uid() $$;

REVOKE ALL ON FUNCTION bb_current_profile_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION bb_current_profile_id() TO authenticated;

-- Enable RLS everywhere.
ALTER TABLE profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans     ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_authorizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions          ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments               ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_ledger         ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE comic_publications     ENABLE ROW LEVEL SECURITY;
ALTER TABLE comic_deliveries       ENABLE ROW LEVEL SECURITY;
ALTER TABLE comic_download_events  ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_updates       ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_appearances    ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_projects        ENABLE ROW LEVEL SECURITY;
ALTER TABLE impact_reports         ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content           ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets           ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_failures           ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_log       ENABLE ROW LEVEL SECURITY;

-- Public, published content: read-only for everyone.
GRANT SELECT ON subscription_plans, campaign_updates, vehicle_appearances, school_projects, impact_reports, site_content TO anon, authenticated;

CREATE POLICY plans_public_read ON subscription_plans FOR SELECT TO anon, authenticated USING (active);
CREATE POLICY updates_public_read ON campaign_updates FOR SELECT TO anon, authenticated USING (published);
CREATE POLICY vehicle_public_read ON vehicle_appearances FOR SELECT TO anon, authenticated USING (published);
CREATE POLICY projects_public_read ON school_projects FOR SELECT TO anon, authenticated USING (published);
CREATE POLICY impact_public_read ON impact_reports FOR SELECT TO anon, authenticated USING (published);
CREATE POLICY site_content_public_read ON site_content FOR SELECT TO anon, authenticated USING (true);

-- Comic metadata is public once published, but the private storage path is not.
GRANT SELECT (id, title, description, cover_image_url, publication_version, is_published, published_at)
  ON comic_publications TO anon, authenticated;
CREATE POLICY comic_public_read ON comic_publications FOR SELECT TO anon, authenticated USING (is_published);

-- Owner-only reads of personal records. No API role can INSERT/UPDATE/DELETE.
GRANT SELECT (id, full_name, email, phone, country, role, created_at, updated_at) ON profiles TO authenticated;
CREATE POLICY profiles_self_read ON profiles FOR SELECT TO authenticated USING (auth_user_id = auth.uid());

GRANT SELECT ON subscriptions TO authenticated;
CREATE POLICY subscriptions_owner_read ON subscriptions FOR SELECT TO authenticated
  USING (user_id = bb_current_profile_id());

GRANT SELECT (id, subscription_id, user_id, provider_reference, provider, amount, currency, status, payment_type,
              billing_cycle, payment_date, verified_at, failure_reason, refunded_amount, refunded_at, created_at)
  ON payments TO authenticated;
CREATE POLICY payments_owner_read ON payments FOR SELECT TO authenticated
  USING (user_id = bb_current_profile_id());

GRANT SELECT (id, subscription_id, user_id, publication_id, delivery_status, delivered_at, token_expires_at,
              download_count, last_downloaded_at, created_at)
  ON comic_deliveries TO authenticated;
CREATE POLICY deliveries_owner_read ON comic_deliveries FOR SELECT TO authenticated
  USING (user_id = bb_current_profile_id());

-- payment_authorizations, payment_ledger, payment_webhook_events, comic_download_events,
-- media_assets, audit_logs, job_failures, notification_log: RLS enabled with NO policies
-- and NO grants => completely inaccessible through the Data API.
