-- 0001_foundation.sql
-- Foundation: Supabase compatibility shims, roles and shared trigger helpers.
-- Safe to run on Supabase (objects already exist) and on vanilla PostgreSQL 14+
-- (local development, CI, integration tests).

-- Supabase API roles. On Supabase these already exist; locally we create them
-- so that RLS policies and grants compile identically.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    CREATE ROLE service_role NOLOGIN BYPASSRLS;
  END IF;
END
$$;

-- auth.uid() shim for non-Supabase environments. Supabase provides the real
-- implementation that reads the verified JWT "sub" claim.
CREATE SCHEMA IF NOT EXISTS auth;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'auth' AND p.proname = 'uid'
  ) THEN
    EXECUTE $fn$
      CREATE FUNCTION auth.uid() RETURNS uuid
      LANGUAGE sql STABLE
      AS $body$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $body$
    $fn$;
  END IF;
END
$$;

-- Generic updated_at maintenance.
CREATE OR REPLACE FUNCTION bb_set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END
$$;

-- Generic append-only guard used by ledgers and audit logs.
CREATE OR REPLACE FUNCTION bb_forbid_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Table % is append-only; % is not permitted', TG_TABLE_NAME, TG_OP
    USING ERRCODE = 'insufficient_privilege';
END
$$;
