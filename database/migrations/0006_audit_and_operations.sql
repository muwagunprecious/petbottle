-- 0006_audit_and_operations.sql

CREATE TABLE audit_logs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id     uuid,
  action       varchar(80) NOT NULL,
  entity_type  varchar(60) NOT NULL,
  entity_id    uuid,
  metadata     jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_hash      varchar(64),
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audit_logs_entity_idx ON audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX audit_logs_actor_idx ON audit_logs (actor_id, created_at DESC);
CREATE INDEX audit_logs_created_idx ON audit_logs (created_at DESC);

CREATE TRIGGER audit_logs_append_only BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION bb_forbid_mutation();

-- Dead-letter record for background jobs that exhausted their retries.
CREATE TABLE job_failures (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue         varchar(60) NOT NULL,
  job_name      varchar(80) NOT NULL,
  job_id        varchar(120),
  payload       jsonb NOT NULL DEFAULT '{}'::jsonb,
  error         text NOT NULL,
  attempts      integer NOT NULL,
  resolved_at   timestamptz,
  resolved_by   uuid REFERENCES profiles(id),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX job_failures_open_idx ON job_failures (queue, created_at DESC) WHERE resolved_at IS NULL;

-- Log of transactional emails (no message bodies, no secrets).
CREATE TABLE notification_log (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid REFERENCES profiles(id),
  template          varchar(60) NOT NULL,
  recipient         varchar(254) NOT NULL,
  dedupe_key        varchar(200) UNIQUE,
  provider_message_id varchar(120),
  status            varchar(20) NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed')),
  error             text,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX notification_log_user_idx ON notification_log (user_id, created_at DESC);
