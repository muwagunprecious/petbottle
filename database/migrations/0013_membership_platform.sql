-- 0013_membership_platform.sql
-- Full Membership, Referral Engine, Protected Streaming Content, Task Centre & Audit Schema.
-- Safe and idempotent on both fresh Postgres 14+ and existing Supabase instances.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- --------------------------------------------------------- 1. profiles updates
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS membership_status varchar(32) NOT NULL DEFAULT 'REGISTERED';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_membership_status_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_membership_status_check CHECK (
        membership_status IN (
          'REGISTERED',
          'PAYMENT_PENDING',
          'PAID_PENDING_REFERRALS',
          'REFERRALS_IN_PROGRESS',
          'ACTIVE',
          'SUSPENDED',
          'CANCELLED',
          'REFUNDED'
        )
      );
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS profiles_membership_status_idx ON public.profiles (membership_status);

-- Keep auth user sync function clean without downgrading admin roles or active status.
CREATE OR REPLACE FUNCTION public.bb_handle_auth_user_created() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth
AS $$
BEGIN
  INSERT INTO public.profiles (auth_user_id, full_name, email, phone, country, role, membership_status)
  VALUES (
    NEW.id,
    coalesce(nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''), 'Member'),
    lower(NEW.email),
    nullif(trim(NEW.raw_user_meta_data->>'phone'), ''),
    coalesce(nullif(trim(NEW.raw_user_meta_data->>'country'), ''), 'Nigeria'),
    'subscriber',
    'REGISTERED'
  )
  ON CONFLICT (email) DO UPDATE SET
    auth_user_id = coalesce(public.profiles.auth_user_id, excluded.auth_user_id),
    updated_at = now();
  RETURN NEW;
END
$$;

-- ------------------------------------------------ 2. membership_payments & webhooks
CREATE TABLE IF NOT EXISTS public.membership_payments (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  provider            varchar(20) NOT NULL DEFAULT 'paystack' CHECK (provider IN ('paystack', 'flutterwave')),
  provider_reference  varchar(120) NOT NULL UNIQUE,
  amount              bigint NOT NULL CHECK (amount > 0),
  currency            varchar(3) NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  payment_status      varchar(24) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'verified', 'failed', 'refunded')),
  payment_type        varchar(24) NOT NULL DEFAULT 'initial' CHECK (payment_type IN ('initial', 'yearly', 'monthly', 'renewal')),
  metadata            jsonb NOT NULL DEFAULT '{}'::jsonb,
  verified_at         timestamptz,
  refunded_at         timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS membership_payments_user_idx ON public.membership_payments (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS membership_payments_status_idx ON public.membership_payments (payment_status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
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

-- ------------------------------------------------ 3. referral engine tables
CREATE TABLE IF NOT EXISTS public.referral_codes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  code        varchar(16) NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.referral_clicks (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id    uuid NOT NULL REFERENCES public.referral_codes(id) ON DELETE CASCADE,
  landing_session_id  varchar(120) NOT NULL,
  ip_hash             varchar(64),
  clicked_at          timestamptz NOT NULL DEFAULT now(),
  source              varchar(60)
);

CREATE INDEX IF NOT EXISTS referral_clicks_code_idx ON public.referral_clicks (referral_code_id, clicked_at DESC);
CREATE INDEX IF NOT EXISTS referral_clicks_session_idx ON public.referral_clicks (landing_session_id, referral_code_id);

CREATE TABLE IF NOT EXISTS public.referrals (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id       uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  referred_user_id       uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE RESTRICT,
  referral_code_id       uuid NOT NULL REFERENCES public.referral_codes(id) ON DELETE RESTRICT,
  attribution_date       timestamptz NOT NULL DEFAULT now(),
  attribution_expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  qualifying_payment_id  uuid REFERENCES public.membership_payments(id) ON DELETE RESTRICT,
  referral_status        varchar(32) NOT NULL DEFAULT 'PENDING_PAYMENT'
                           CHECK (referral_status IN ('PENDING_PAYMENT', 'VERIFIED', 'REJECTED', 'REFUNDED')),
  fraud_flag             boolean NOT NULL DEFAULT false,
  fraud_reason           text,
  verified_at            timestamptz,
  created_at             timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT referrals_no_self_referral CHECK (referrer_user_id <> referred_user_id)
);

CREATE INDEX IF NOT EXISTS referrals_referrer_idx ON public.referrals (referrer_user_id, referral_status);
CREATE INDEX IF NOT EXISTS referrals_code_idx ON public.referrals (referral_code_id);

CREATE TABLE IF NOT EXISTS public.member_access (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  access_status            varchar(32) NOT NULL DEFAULT 'REGISTERED'
                             CHECK (access_status IN (
                               'REGISTERED',
                               'PAYMENT_PENDING',
                               'PAID_PENDING_REFERRALS',
                               'REFERRALS_IN_PROGRESS',
                               'ACTIVE',
                               'SUSPENDED',
                               'CANCELLED',
                               'REFUNDED'
                             )),
  verified_initial_payment boolean NOT NULL DEFAULT false,
  verified_referral_count  integer NOT NULL DEFAULT 0 CHECK (verified_referral_count >= 0),
  activated_at             timestamptz,
  suspended_at             timestamptz,
  updated_at               timestamptz NOT NULL DEFAULT now()
);

-- ------------------------------------------------ 4. streaming media & watch history
CREATE TABLE IF NOT EXISTS public.content_categories (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         varchar(120) NOT NULL,
  slug         varchar(80) NOT NULL UNIQUE,
  description  text NOT NULL DEFAULT '',
  sort_order   integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.content_categories (name, slug, description, sort_order) VALUES
  ('Movies', 'movies', 'Full-length feature films and original narratives.', 1),
  ('African Stories', 'african-stories', 'Contemporary African culture, animation, and graphic stories.', 2),
  ('Documentaries', 'documentaries', 'Documentary features from the PET-bottle school campaign.', 3),
  ('Creative Education', 'creative-education', 'Art workshops, masterclasses, and storytelling lessons.', 4),
  ('Behind the Scenes', 'behind-the-scenes', 'Studio dispatches and campaign tour footage.', 5),
  ('Exclusive Campaign Content', 'exclusive-campaign', 'Member-only premiere drops and Guinness World Records archives.', 6),
  ('Featured Collections', 'featured-collections', 'Curated flagship releases selected by Slum Art Foundation.', 7)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.media_content (
  id                         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title                      varchar(200) NOT NULL,
  slug                       varchar(140) NOT NULL UNIQUE,
  description                text NOT NULL DEFAULT '',
  category_id                uuid REFERENCES public.content_categories(id) ON DELETE SET NULL,
  content_type               varchar(40) NOT NULL DEFAULT 'movie'
                               CHECK (content_type IN ('movie', 'series', 'documentary', 'education', 'behind_the_scenes', 'exclusive')),
  tags                       text[] NOT NULL DEFAULT ARRAY[]::text[],
  thumbnail_url              text,
  poster_url                 text,
  private_video_storage_path text,
  streaming_provider         varchar(40) NOT NULL DEFAULT 'supabase',
  streaming_asset_id         text,
  duration_seconds           integer NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  content_rating             varchar(20) NOT NULL DEFAULT 'PG',
  published                  boolean NOT NULL DEFAULT false,
  featured                   boolean NOT NULL DEFAULT false,
  release_date               timestamptz,
  created_at                 timestamptz NOT NULL DEFAULT now(),
  updated_at                 timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS media_content_published_idx ON public.media_content (published, featured DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS media_content_category_idx ON public.media_content (category_id, published);

CREATE TABLE IF NOT EXISTS public.watch_history (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content_id        uuid NOT NULL REFERENCES public.media_content(id) ON DELETE CASCADE,
  progress_seconds  integer NOT NULL DEFAULT 0 CHECK (progress_seconds >= 0),
  completed         boolean NOT NULL DEFAULT false,
  last_watched_at   timestamptz NOT NULL DEFAULT now(),
  created_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT watch_history_user_content_uidx UNIQUE (user_id, content_id)
);

CREATE INDEX IF NOT EXISTS watch_history_user_recent_idx ON public.watch_history (user_id, last_watched_at DESC);

-- ------------------------------------------------ 5. task centre, notifications, audit, site content
CREATE TABLE IF NOT EXISTS public.tasks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           varchar(200) NOT NULL,
  description     text NOT NULL DEFAULT '',
  instructions    text NOT NULL DEFAULT '',
  attachment_url  text,
  media_url       text,
  allowed_formats text[] NOT NULL DEFAULT ARRAY['pdf','jpg','png','mp4','docx','txt']::text[],
  max_file_mb     integer NOT NULL DEFAULT 25 CHECK (max_file_mb BETWEEN 1 AND 500),
  priority        varchar(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  deadline        timestamptz,
  created_by      uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_type     varchar(24) NOT NULL DEFAULT 'all_active' CHECK (target_type IN ('all_active', 'selected', 'public')),
  task_status     varchar(24) NOT NULL DEFAULT 'ACTIVE' CHECK (task_status IN ('DRAFT', 'ACTIVE', 'ARCHIVED')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tasks_status_deadline_idx ON public.tasks (task_status, deadline);

CREATE TABLE IF NOT EXISTS public.task_assignments (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id            uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id            uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_at        timestamptz NOT NULL DEFAULT now(),
  assignment_status  varchar(24) NOT NULL DEFAULT 'NEW'
                       CHECK (assignment_status IN ('NEW', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REVISION_REQUIRED', 'COMPLETED')),
  created_at         timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT task_assignments_unique UNIQUE (task_id, user_id)
);

CREATE INDEX IF NOT EXISTS task_assignments_user_idx ON public.task_assignments (user_id, assignment_status);

CREATE TABLE IF NOT EXISTS public.task_submissions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id            uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id            uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  submission_text    text NOT NULL DEFAULT '',
  submission_link    text,
  attachment_paths   jsonb NOT NULL DEFAULT '[]'::jsonb,
  submission_status  varchar(24) NOT NULL DEFAULT 'SUBMITTED'
                       CHECK (submission_status IN ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REVISION_REQUIRED', 'REJECTED', 'COMPLETED')),
  submitted_at       timestamptz NOT NULL DEFAULT now(),
  reviewed_by        uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewer_feedback  text,
  reviewed_at        timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS task_submissions_task_user_idx ON public.task_submissions (task_id, user_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.notifications (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  notification_type  varchar(40) NOT NULL,
  title              varchar(200) NOT NULL,
  message            text NOT NULL DEFAULT '',
  related_entity_id  uuid,
  is_read            boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notifications_user_unread_idx ON public.notifications (user_id, is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id     uuid,
  action       varchar(80) NOT NULL,
  entity_type  varchar(60) NOT NULL,
  entity_id    uuid,
  metadata     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_logs_entity_idx ON public.audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_created_idx ON public.audit_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS public.site_content (
  key         varchar(80) PRIMARY KEY,
  value       jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by  uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- ------------------------------------------------ 6. triggers & referral state engine
DROP TRIGGER IF EXISTS media_content_updated_at ON public.media_content;
CREATE TRIGGER media_content_updated_at BEFORE UPDATE ON public.media_content
  FOR EACH ROW EXECUTE FUNCTION public.bb_set_updated_at();

DROP TRIGGER IF EXISTS tasks_updated_at ON public.tasks;
CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.bb_set_updated_at();

DROP TRIGGER IF EXISTS member_access_updated_at ON public.member_access;
CREATE TRIGGER member_access_updated_at BEFORE UPDATE ON public.member_access
  FOR EACH ROW EXECUTE FUNCTION public.bb_set_updated_at();

-- Generate unique non-guessable 8-char alphanumeric referral code
CREATE OR REPLACE FUNCTION public.bb_generate_member_ref_code() RETURNS varchar
LANGUAGE plpgsql AS $$
DECLARE
  v_code varchar;
  v_chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  i integer;
BEGIN
  LOOP
    v_bytes := decode(md5(random()::text || clock_timestamp()::text || gen_random_uuid()::text), 'hex');
    v_code := '';
    FOR i IN 0..7 LOOP
      v_code := v_code || substr(v_chars, (get_byte(v_bytes, i) % length(v_chars)) + 1, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.referral_codes WHERE code = v_code);
  END LOOP;
  RETURN v_code;
END
$$;

-- Recompute a member's access state strictly from verified DB payments and verified non-fraud referrals
CREATE OR REPLACE FUNCTION public.bb_recompute_member_state(p_user_id uuid)
RETURNS public.member_access
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_has_paid boolean;
  v_ref_count integer;
  v_required integer := 3;
  v_status varchar(32);
  v_access public.member_access%ROWTYPE;
  v_prev_status varchar(32);
BEGIN
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;

  SELECT coalesce(required_referrals, 3) INTO v_required FROM public.referral_settings WHERE id = true;

  SELECT EXISTS (
    SELECT 1 FROM public.membership_payments
     WHERE user_id = p_user_id
       AND payment_status = 'verified'
       AND amount >= 100000
  ) INTO v_has_paid;

  SELECT count(*)::int INTO v_ref_count
    FROM public.referrals r
    JOIN public.membership_payments mp ON mp.id = r.qualifying_payment_id
   WHERE r.referrer_user_id = p_user_id
     AND r.referral_status = 'VERIFIED'
     AND r.fraud_flag = false
     AND mp.payment_status = 'verified'
     AND mp.amount >= 100000;

  SELECT access_status INTO v_prev_status FROM public.member_access WHERE user_id = p_user_id;

  IF v_profile.membership_status IN ('SUSPENDED', 'CANCELLED') THEN
    v_status := v_profile.membership_status;
  ELSIF EXISTS (
    SELECT 1 FROM public.membership_payments WHERE user_id = p_user_id AND payment_status = 'refunded'
  ) AND NOT v_has_paid THEN
    v_status := 'REFUNDED';
  ELSIF NOT v_has_paid THEN
    IF EXISTS (SELECT 1 FROM public.membership_payments WHERE user_id = p_user_id AND payment_status = 'pending') THEN
      v_status := 'PAYMENT_PENDING';
    ELSE
      v_status := 'REGISTERED';
    END IF;
  ELSIF v_ref_count >= v_required THEN
    v_status := 'ACTIVE';
  ELSIF v_ref_count > 0 THEN
    v_status := 'REFERRALS_IN_PROGRESS';
  ELSE
    v_status := 'PAID_PENDING_REFERRALS';
  END IF;

  INSERT INTO public.member_access (
    user_id, access_status, verified_initial_payment, verified_referral_count, activated_at
  ) VALUES (
    p_user_id, v_status, v_has_paid, v_ref_count,
    CASE WHEN v_status = 'ACTIVE' THEN now() ELSE NULL END
  )
  ON CONFLICT (user_id) DO UPDATE SET
    access_status = excluded.access_status,
    verified_initial_payment = excluded.verified_initial_payment,
    verified_referral_count = excluded.verified_referral_count,
    activated_at = CASE
      WHEN excluded.access_status = 'ACTIVE' THEN coalesce(public.member_access.activated_at, now())
      ELSE NULL
    END,
    updated_at = now()
  RETURNING * INTO v_access;

  UPDATE public.profiles
     SET membership_status = v_status,
         updated_at = now()
   WHERE id = p_user_id;

  -- Issue code upon first verified payment
  IF v_has_paid AND NOT EXISTS (SELECT 1 FROM public.referral_codes WHERE user_id = p_user_id) THEN
    INSERT INTO public.referral_codes (user_id, code)
    VALUES (p_user_id, public.bb_generate_member_ref_code())
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  -- Notify user when membership newly activates
  IF v_status = 'ACTIVE' AND coalesce(v_prev_status, '') <> 'ACTIVE' THEN
    INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id)
    VALUES (
      p_user_id,
      'membership_activated',
      'Membership Unlocked!',
      'All 3 qualifying referrals have been verified. Your member content dashboard and task centre are now active.',
      p_user_id
    );
  END IF;

  RETURN v_access;
END
$$;

-- Confirm member initial/yearly payment cleanly inside a transaction
CREATE OR REPLACE FUNCTION public.bb_confirm_membership_payment(
  p_user_id uuid,
  p_reference text,
  p_amount bigint,
  p_payment_type text DEFAULT 'initial',
  p_metadata jsonb DEFAULT '{}'::jsonb
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_pay public.membership_payments%ROWTYPE;
  v_ref public.referrals%ROWTYPE;
  v_access public.member_access%ROWTYPE;
  v_code varchar(16);
  v_already boolean := false;
BEGIN
  IF p_amount < 100000 THEN
    RAISE EXCEPTION 'Qualifying membership payment must be at least 100000 kobo';
  END IF;

  SELECT * INTO v_pay FROM public.membership_payments WHERE provider_reference = p_reference FOR UPDATE;
  IF FOUND AND v_pay.payment_status = 'verified' THEN
    v_already := true;
  ELSIF FOUND THEN
    UPDATE public.membership_payments
       SET payment_status = 'verified',
           amount = p_amount,
           verified_at = now(),
           metadata = coalesce(metadata, '{}'::jsonb) || coalesce(p_metadata, '{}'::jsonb)
     WHERE id = v_pay.id
     RETURNING * INTO v_pay;
  ELSE
    INSERT INTO public.membership_payments (
      user_id, provider, provider_reference, amount, currency, payment_status, payment_type, metadata, verified_at
    ) VALUES (
      p_user_id, 'paystack', p_reference, p_amount, 'NGN', 'verified',
      CASE WHEN p_payment_type IN ('initial','yearly','monthly','renewal') THEN p_payment_type ELSE 'initial' END,
      coalesce(p_metadata, '{}'::jsonb), now()
    )
    RETURNING * INTO v_pay;
  END IF;

  -- Check if user was referred and validate referral eligibility (prevent circular / self / expired attribution)
  SELECT * INTO v_ref FROM public.referrals WHERE referred_user_id = p_user_id FOR UPDATE;
  IF FOUND AND v_ref.referral_status = 'PENDING_PAYMENT' AND v_ref.fraud_flag = false THEN
    IF v_ref.attribution_expires_at >= now()
       AND v_ref.referrer_user_id <> p_user_id
       AND NOT EXISTS (
         -- Prevent direct A <-> B circular referral loop
         SELECT 1 FROM public.referrals back
          WHERE back.referrer_user_id = p_user_id
            AND back.referred_user_id = v_ref.referrer_user_id
       ) THEN
      UPDATE public.referrals
         SET qualifying_payment_id = v_pay.id,
             referral_status = 'VERIFIED',
             verified_at = now()
       WHERE id = v_ref.id;

      INSERT INTO public.notifications (user_id, notification_type, title, message, related_entity_id)
      VALUES (
        v_ref.referrer_user_id,
        'referral_verified',
        'Referral Verified!',
        'One of your invited friends completed their qualifying ₦1,000 membership payment.',
        v_ref.id
      );

      PERFORM public.bb_recompute_member_state(v_ref.referrer_user_id);
    END IF;
  END IF;

  SELECT * INTO v_access FROM public.bb_recompute_member_state(p_user_id);
  SELECT code INTO v_code FROM public.referral_codes WHERE user_id = p_user_id;

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (p_user_id, 'membership.payment_verified', 'membership_payment', v_pay.id, jsonb_build_object('reference', p_reference, 'amount', p_amount));

  RETURN jsonb_build_object(
    'already_confirmed', v_already,
    'payment_id', v_pay.id,
    'referral_code', v_code,
    'access_status', v_access.access_status,
    'verified_referral_count', v_access.verified_referral_count
  );
END
$$;

-- Refund / chargeback handler that revokes invalid referral credit cleanly
CREATE OR REPLACE FUNCTION public.bb_handle_membership_refund(p_reference text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_pay public.membership_payments%ROWTYPE;
  v_ref public.referrals%ROWTYPE;
BEGIN
  SELECT * INTO v_pay FROM public.membership_payments WHERE provider_reference = p_reference FOR UPDATE;
  IF NOT FOUND OR v_pay.payment_status = 'refunded' THEN RETURN; END IF;

  UPDATE public.membership_payments
     SET payment_status = 'refunded', refunded_at = now()
   WHERE id = v_pay.id;

  UPDATE public.referrals
     SET referral_status = 'REFUNDED'
   WHERE qualifying_payment_id = v_pay.id
   RETURNING * INTO v_ref;

  IF FOUND THEN
    PERFORM public.bb_recompute_member_state(v_ref.referrer_user_id);
  END IF;

  PERFORM public.bb_recompute_member_state(v_pay.user_id);

  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (v_pay.user_id, 'membership.payment_refunded', 'membership_payment', v_pay.id, jsonb_build_object('reference', p_reference));
END
$$;

-- ------------------------------------------------ 7. RLS & strict permissions
ALTER TABLE public.membership_payments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_codes         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_clicks        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_access          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_categories     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_content          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_history          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_assignments       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_submissions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content           ENABLE ROW LEVEL SECURITY;

-- Revoke broad client API privileges; server API uses service_role or explicit scoped reads.
REVOKE ALL ON public.membership_payments, public.payment_webhook_events, public.referral_codes,
  public.referral_clicks, public.referrals, public.member_access, public.content_categories,
  public.media_content, public.watch_history, public.tasks, public.task_assignments,
  public.task_submissions, public.notifications, public.audit_logs, public.site_content
  FROM anon, authenticated;

GRANT SELECT ON public.content_categories, public.site_content TO anon, authenticated;
DROP POLICY IF EXISTS categories_public_read ON public.content_categories;
CREATE POLICY categories_public_read ON public.content_categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS site_content_public_read ON public.site_content;
CREATE POLICY site_content_public_read ON public.site_content FOR SELECT TO anon, authenticated USING (true);

-- Expose only safe public columns of published media_content (never private_video_storage_path)
GRANT SELECT (id, title, slug, description, category_id, content_type, tags, thumbnail_url, poster_url, duration_seconds, content_rating, published, featured, release_date, created_at)
  ON public.media_content TO anon, authenticated;
DROP POLICY IF EXISTS media_public_metadata ON public.media_content;
CREATE POLICY media_public_metadata ON public.media_content FOR SELECT TO anon, authenticated USING (published = true);

REVOKE ALL ON FUNCTION public.bb_confirm_membership_payment(uuid, text, bigint, text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.bb_handle_membership_refund(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.bb_recompute_member_state(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bb_confirm_membership_payment(uuid, text, bigint, text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.bb_handle_membership_refund(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.bb_recompute_member_state(uuid) TO service_role;
