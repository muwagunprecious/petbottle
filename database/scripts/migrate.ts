/**
 * Versioned migration runner.
 *
 *   npm run db:migrate            # apply pending migrations
 *   npm run db:migrate -- --status
 *
 * Uses DIRECT_DATABASE_URL (a direct, non-pooled session connection) because
 * migrations need session-level advisory locks and DDL, which transaction-mode
 * poolers (PgBouncer/Supavisor) do not support reliably.
 */
import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const MIGRATIONS_DIR = path.resolve(__dirname, '..', 'migrations');
const LOCK_ID = 727_001; // arbitrary constant advisory lock key

export interface MigrationFile {
  version: string;
  name: string;
  sql: string;
  checksum: string;
}

export async function loadMigrations(dir = MIGRATIONS_DIR): Promise<MigrationFile[]> {
  const files = (await readdir(dir)).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort();
  return Promise.all(
    files.map(async (file) => {
      const sql = await readFile(path.join(dir, file), 'utf8');
      return {
        version: file.slice(0, 4),
        name: file,
        sql,
        checksum: createHash('sha256').update(sql).digest('hex'),
      };
    }),
  );
}

export async function migrate(connectionString: string, opts: { log?: (m: string) => void } = {}): Promise<string[]> {
  const log = opts.log ?? console.log;
  const client = new pg.Client({ connectionString, application_name: 'bb-migrate' });
  await client.connect();
  const applied: string[] = [];
  try {
    await client.query('SELECT pg_advisory_lock($1)', [LOCK_ID]);
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version     varchar(4) PRIMARY KEY,
        name        text NOT NULL,
        checksum    char(64) NOT NULL,
        applied_at  timestamptz NOT NULL DEFAULT now()
      )`);
    // Not reachable through the Supabase Data API.
    await client.query('ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY');

    const { rows } = await client.query<{ version: string; checksum: string; name: string }>(
      'SELECT version, checksum, name FROM schema_migrations',
    );
    const done = new Map(rows.map((r) => [r.version, r]));

    for (const m of await loadMigrations()) {
      const existing = done.get(m.version);
      if (existing) {
        if (existing.checksum.trim() !== m.checksum) {
          throw new Error(
            `Migration ${m.name} has been modified after it was applied (checksum mismatch). ` +
              'Create a new migration instead of editing an applied one.',
          );
        }
        continue;
      }
      log(`→ applying ${m.name}`);
      await client.query('BEGIN');
      try {
        await client.query(m.sql);
        await client.query('INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)', [
          m.version,
          m.name,
          m.checksum,
        ]);
        await client.query('COMMIT');
        applied.push(m.name);
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Migration ${m.name} failed: ${(err as Error).message}`);
      }
    }
    log(applied.length ? `✓ applied ${applied.length} migration(s)` : '✓ database is up to date');
    return applied;
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [LOCK_ID]).catch(() => undefined);
    await client.end();
  }
}

async function status(connectionString: string) {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const exists = await client.query(`SELECT to_regclass('public.schema_migrations') AS t`);
    const applied = new Set<string>();
    if (exists.rows[0]?.t) {
      const { rows } = await client.query<{ version: string }>('SELECT version FROM schema_migrations');
      rows.forEach((r) => applied.add(r.version));
    }
    for (const m of await loadMigrations()) console.log(`${applied.has(m.version) ? '[x]' : '[ ]'} ${m.name}`);
  } finally {
    await client.end();
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) {
    console.error('DIRECT_DATABASE_URL (or DATABASE_URL) must be set');
    process.exit(1);
  }
  (process.argv.includes('--status') ? status(url) : migrate(url).then(() => undefined)).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
