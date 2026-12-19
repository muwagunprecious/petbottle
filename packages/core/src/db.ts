import pg from 'pg';
import { env } from './env';
import { logger } from './logger';

// int8 (bigint) -> number. All monetary values are kobo and far below 2^53.
pg.types.setTypeParser(20, (v) => {
  const n = Number(v);
  if (!Number.isSafeInteger(n)) throw new RangeError(`int8 value ${v} exceeds safe integer range`);
  return n;
});
// numeric -> number (used for verified_progress percentages only)
pg.types.setTypeParser(1700, (v) => Number(v));

export type Queryable = Pick<pg.Pool, 'query'> | pg.PoolClient;

type PoolHolder = { pool?: pg.Pool; poolName?: string };
const holder = globalThis as unknown as { __bbPool?: PoolHolder };
holder.__bbPool ??= {};

/**
 * Process-wide connection pool.
 *
 * DATABASE_URL must point at the transaction-mode pooler (Supabase Supavisor
 * port 6543 or PgBouncer). The pool size is intentionally small: with N app
 * instances the total upstream demand is N × DB_POOL_MAX, which the pooler
 * multiplexes onto a fixed number of real Postgres connections.
 *
 * pg sends unnamed (protocol-level) prepared statements for parameterised
 * queries, which are compatible with transaction pooling. Named prepared
 * statements are deliberately not used.
 */
export function getPool(): pg.Pool {
  if (holder.__bbPool!.pool) return holder.__bbPool!.pool;
  const e = env();
  if (!e.DATABASE_URL) {
    throw new Error('DATABASE_URL is required to open a direct PostgreSQL pool.');
  }
  const ssl =
    e.DB_SSL === 'disable' ? false : e.DB_SSL === 'no-verify' ? { rejectUnauthorized: false } : { rejectUnauthorized: true };
  const pool = new pg.Pool({
    connectionString: e.DATABASE_URL,
    max: e.DB_POOL_MAX,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: e.DB_CONNECTION_TIMEOUT_MS,
    // Client-side guard; server-side statement_timeout is also set per role and per transaction.
    query_timeout: e.DB_STATEMENT_TIMEOUT_MS + 2_000,
    application_name: process.env.BB_PROCESS_NAME || 'bb-web',
    allowExitOnIdle: false,
    ssl,
  });
  pool.on('error', (err) => logger.error('pg pool background error', { err }));
  holder.__bbPool!.pool = pool;
  return pool;
}

/** Replace the pool (integration tests). */
export function setPool(pool: pg.Pool | undefined): void {
  holder.__bbPool!.pool = pool;
}

export async function closePool(): Promise<void> {
  const pool = holder.__bbPool!.pool;
  holder.__bbPool!.pool = undefined;
  if (pool) await pool.end();
}

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
  client: Queryable = getPool(),
): Promise<pg.QueryResult<T>> {
  const started = Date.now();
  try {
    return await client.query<T>(text, params);
  } finally {
    const ms = Date.now() - started;
    if (ms > 500) logger.warn('slow query', { ms, sql: text.slice(0, 160) });
  }
}

export async function one<T extends pg.QueryResultRow>(text: string, params: unknown[] = [], client?: Queryable): Promise<T | null> {
  const res = await query<T>(text, params, client);
  return res.rows[0] ?? null;
}

export async function many<T extends pg.QueryResultRow>(text: string, params: unknown[] = [], client?: Queryable): Promise<T[]> {
  const res = await query<T>(text, params, client);
  return res.rows;
}

type Isolation = 'READ COMMITTED' | 'REPEATABLE READ' | 'SERIALIZABLE';

const RETRYABLE = new Set(['40001', '40P01']); // serialization_failure, deadlock_detected

/**
 * Runs `fn` inside a short-lived transaction with a server-side statement
 * timeout. Serialization failures and deadlocks are retried with jitter.
 * `afterCommit` callbacks (e.g. queue jobs) run only once the commit succeeds,
 * so background work is never scheduled for rolled-back data.
 */
export async function withTransaction<T>(
  fn: (client: pg.PoolClient, tx: { afterCommit: (cb: () => unknown) => void }) => Promise<T>,
  opts: { isolation?: Isolation; retries?: number; source?: string } = {},
): Promise<T> {
  const retries = opts.retries ?? 3;
  const pool = getPool();
  for (let attempt = 0; ; attempt++) {
    const client = await pool.connect();
    const callbacks: Array<() => unknown> = [];
    try {
      await client.query(`BEGIN ISOLATION LEVEL ${opts.isolation ?? 'READ COMMITTED'}`);
      await client.query(`SELECT set_config('statement_timeout', $1, true)`, [String(env().DB_STATEMENT_TIMEOUT_MS)]);
      if (opts.source) await client.query(`SELECT set_config('bb.source', $1, true)`, [opts.source.slice(0, 60)]);
      const result = await fn(client, { afterCommit: (cb) => callbacks.push(cb) });
      await client.query('COMMIT');
      client.release();
      for (const cb of callbacks) {
        try {
          await cb();
        } catch (err) {
          logger.error('afterCommit callback failed', { err });
        }
      }
      return result;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => undefined);
      client.release();
      const code = (err as { code?: string }).code;
      if (code && RETRYABLE.has(code) && attempt < retries) {
        await new Promise((r) => setTimeout(r, 25 * 2 ** attempt + Math.random() * 25));
        continue;
      }
      throw err;
    }
  }
}

export async function pingDatabase(): Promise<boolean> {
  try {
    await query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

export function isUniqueViolation(err: unknown, constraint?: string): boolean {
  const e = err as { code?: string; constraint?: string };
  return e?.code === '23505' && (!constraint || e.constraint === constraint);
}
