-- 0004_comic.sql

CREATE TABLE comic_publications (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title                 varchar(200) NOT NULL,
  description           text NOT NULL DEFAULT '',
  cover_image_url       text,
  -- Path inside the PRIVATE storage bucket; never a public URL.
  pdf_storage_path      text CHECK (pdf_storage_path IS NULL OR pdf_storage_path !~ '^https?://'),
  pdf_size_bytes        bigint CHECK (pdf_size_bytes IS NULL OR pdf_size_bytes > 0),
  publication_version   varchar(40) NOT NULL,
  is_published          boolean NOT NULL DEFAULT false,
  published_at          timestamptz,
  created_by            uuid REFERENCES profiles(id),
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  UNIQUE (publication_version),
  CONSTRAINT comic_published_requires_pdf CHECK (NOT is_published OR pdf_storage_path IS NOT NULL)
);

-- Only one publication may be the live deliverable at a time.
CREATE UNIQUE INDEX comic_publications_single_published_uidx ON comic_publications ((true)) WHERE is_published;

CREATE TRIGGER comic_publications_updated_at BEFORE UPDATE ON comic_publications
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE TABLE comic_deliveries (
  id                           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id              uuid NOT NULL REFERENCES subscriptions(id) ON DELETE RESTRICT,
  user_id                      uuid NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  publication_id               uuid NOT NULL REFERENCES comic_publications(id) ON DELETE RESTRICT,
  recipient_email              varchar(254) NOT NULL,
  delivery_status              varchar(20) NOT NULL DEFAULT 'pending'
                                 CHECK (delivery_status IN ('pending', 'queued', 'sent', 'failed', 'downloaded')),
  -- SHA-256 hex of the random download token. The raw token is only ever in the email.
  secure_download_token_hash   varchar(64) UNIQUE,
  token_expires_at             timestamptz,
  download_count               integer NOT NULL DEFAULT 0 CHECK (download_count >= 0),
  last_downloaded_at           timestamptz,
  send_attempts                integer NOT NULL DEFAULT 0,
  last_error                   text,
  delivered_at                 timestamptz,
  created_at                   timestamptz NOT NULL DEFAULT now(),
  updated_at                   timestamptz NOT NULL DEFAULT now(),
  -- Duplicate delivery prevention: one delivery record per subscription per publication.
  CONSTRAINT comic_deliveries_unique UNIQUE (subscription_id, publication_id)
);

CREATE INDEX comic_deliveries_status_idx ON comic_deliveries (delivery_status, created_at);
CREATE INDEX comic_deliveries_user_idx ON comic_deliveries (user_id);

CREATE TRIGGER comic_deliveries_updated_at BEFORE UPDATE ON comic_deliveries
  FOR EACH ROW EXECUTE FUNCTION bb_set_updated_at();

CREATE TABLE comic_download_events (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  delivery_id   uuid NOT NULL REFERENCES comic_deliveries(id) ON DELETE RESTRICT,
  ip_hash       varchar(64),
  user_agent    varchar(300),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX comic_download_events_delivery_idx ON comic_download_events (delivery_id, created_at DESC);
