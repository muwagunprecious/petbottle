-- 0005_campaign.sql

CREATE TABLE campaign_updates (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           varchar(200) NOT NULL,
  slug            varchar(120) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt         varchar(400),
  content         text NOT NULL,
  featured_image  text,
  published       boolean NOT NULL DEFAULT false,
  published_at    timestamptz,
  author_id       uuid REFERENCES profiles(id),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT campaign_updates_published_at CHECK (NOT published OR published_at IS NOT NULL)
);

CREATE INDEX campaign_updates_published_idx ON campaign_updates (published, published_at DESC);

CREATE TRIGGER campaign_updates_updated_at BEFORE UPDATE ON campaign_updates
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE TABLE vehicle_appearances (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location_name    varchar(200) NOT NULL,
  state            varchar(40) NOT NULL,
  description      text NOT NULL DEFAULT '',
  appearance_date  timestamptz NOT NULL,
  image_urls       jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(image_urls) = 'array' AND jsonb_array_length(image_urls) <= 20),
  video_url        text,
  published        boolean NOT NULL DEFAULT false,
  created_by       uuid REFERENCES profiles(id),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX vehicle_appearances_published_idx ON vehicle_appearances (published, appearance_date DESC);

CREATE TRIGGER vehicle_appearances_updated_at BEFORE UPDATE ON vehicle_appearances
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE TABLE school_projects (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_name         varchar(200) NOT NULL,
  state                varchar(40) NOT NULL,
  community            varchar(200) NOT NULL,
  project_description  text NOT NULL DEFAULT '',
  project_status       varchar(20) NOT NULL DEFAULT 'planned'
                         CHECK (project_status IN ('planned', 'fundraising', 'in_progress', 'completed')),
  verified_progress    numeric(5,2) NOT NULL DEFAULT 0 CHECK (verified_progress BETWEEN 0 AND 100),
  progress_verified_by uuid REFERENCES profiles(id),
  progress_verified_at timestamptz,
  bottles_used         bigint CHECK (bottles_used IS NULL OR bottles_used >= 0),
  image_urls           jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(image_urls) = 'array' AND jsonb_array_length(image_urls) <= 20),
  published            boolean NOT NULL DEFAULT false,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT school_projects_completed_progress CHECK (project_status <> 'completed' OR verified_progress = 100)
);

CREATE INDEX school_projects_published_idx ON school_projects (published, state);

CREATE TRIGGER school_projects_updated_at BEFORE UPDATE ON school_projects
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE TABLE impact_reports (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_title             varchar(200) NOT NULL,
  reporting_period         varchar(60) NOT NULL,
  period_start             date NOT NULL,
  period_end               date NOT NULL,
  summary                  text NOT NULL DEFAULT '',
  -- Snapshotted by the server from verified payments at publish time; not admin-entered.
  actual_amount_received   bigint NOT NULL CHECK (actual_amount_received >= 0),
  amount_allocated         bigint NOT NULL CHECK (amount_allocated >= 0),
  report_document_url      text,
  published                boolean NOT NULL DEFAULT false,
  published_at             timestamptz,
  created_by               uuid REFERENCES profiles(id),
  created_at               timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT impact_reports_period CHECK (period_end >= period_start)
);

CREATE INDEX impact_reports_published_idx ON impact_reports (published, period_end DESC);

-- Editable homepage / site copy managed from the admin dashboard.
CREATE TABLE site_content (
  key         varchar(60) PRIMARY KEY CHECK (key ~ '^[a-z0-9_]+$'),
  value       jsonb NOT NULL,
  updated_by  uuid REFERENCES profiles(id),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Registry of uploaded media (object storage keys, not file bytes).
CREATE TABLE media_assets (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket        varchar(60) NOT NULL,
  path          text NOT NULL,
  kind          varchar(30) NOT NULL CHECK (kind IN ('comic_pdf', 'comic_cover', 'campaign_image', 'impact_document')),
  content_type  varchar(80) NOT NULL,
  size_bytes    bigint NOT NULL CHECK (size_bytes > 0),
  public_url    text,
  uploaded_by   uuid REFERENCES profiles(id),
  verified_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bucket, path)
);
