import { getRedis } from './redis';
import { logger } from './logger';

/**
 * Cache-aside helper for PUBLIC data only. Never pass user-specific or
 * financial-detail payloads through this cache: keys are global.
 *
 *  - Values are JSON-serialised with a version prefix so schema changes can be
 *    rolled out by bumping CACHE_VERSION.
 *  - A short-lived lock prevents a thundering herd of DB queries when a hot
 *    key expires during a traffic spike (e.g. 2,000 users hitting the homepage).
 *  - If Redis is unavailable we fall back to the loader (fail-open).
 */
const CACHE_VERSION = 'v1';
const k = (key: string) => `bb:${CACHE_VERSION}:public:${key}`;

const memory = new Map<string, { value: unknown; expires: number }>();
const inflight = new Map<string, Promise<unknown>>();

export const CacheKeys = {
  plans: 'plans',
  stats: 'campaign-stats',
  updates: (page: number) => `updates:p${page}`,
  update: (slug: string) => `update:${slug}`,
  impact: 'impact-reports',
  vehicle: 'vehicle-appearances',
  projects: 'school-projects',
  homepage: 'homepage',
  publication: 'comic-publication',
} as const;

export const CacheTTL = {
  plans: 600,
  stats: 60,
  updates: 120,
  impact: 300,
  vehicle: 120,
  projects: 120,
  homepage: 300,
  publication: 300,
} as const;

export async function cached<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
  const redis = getRedis();
  const fullKey = k(key);

  // Process-local micro cache (2s) absorbs bursts on a single instance.
  const local = memory.get(fullKey);
  if (local && local.expires > Date.now()) return local.value as T;

  // Coalesce concurrent misses within this process.
  const pending = inflight.get(fullKey);
  if (pending) return pending as Promise<T>;

  const run = (async () => {
    if (redis) {
      try {
        const hit = await redis.get(fullKey);
        if (hit !== null) {
          const value = JSON.parse(hit) as T;
          memory.set(fullKey, { value, expires: Date.now() + 2_000 });
          return value;
        }
        // Cross-instance stampede protection.
        const gotLock = await redis.set(`${fullKey}:lock`, '1', 'EX', 5, 'NX');
        if (!gotLock) {
          await new Promise((r) => setTimeout(r, 120));
          const retry = await redis.get(fullKey);
          if (retry !== null) return JSON.parse(retry) as T;
        }
      } catch (err) {
        logger.warn('cache read failed; using loader', { key, err: (err as Error).message });
      }
    }
    const value = await loader();
    memory.set(fullKey, { value, expires: Date.now() + 2_000 });
    if (redis) {
      redis
        .multi()
        .set(fullKey, JSON.stringify(value), 'EX', ttlSeconds)
        .del(`${fullKey}:lock`)
        .exec()
        .catch((err) => logger.warn('cache write failed', { key, err: (err as Error).message }));
    }
    return value;
  })();

  inflight.set(fullKey, run);
  try {
    return await run;
  } finally {
    inflight.delete(fullKey);
  }
}

/** Invalidate exact keys and/or every key with a prefix (e.g. "updates:"). */
export async function invalidate(...keys: string[]): Promise<void> {
  for (const key of keys) {
    for (const mk of memory.keys()) if (mk.startsWith(k(key))) memory.delete(mk);
  }
  const redis = getRedis();
  if (!redis) return;
  try {
    for (const key of keys) {
      if (key.endsWith(':')) {
        let cursor = '0';
        do {
          const [next, found] = await redis.scan(cursor, 'MATCH', `${k(key)}*`, 'COUNT', 200);
          cursor = next;
          if (found.length) await redis.del(...found);
        } while (cursor !== '0');
      } else {
        await redis.del(k(key));
      }
    }
  } catch (err) {
    logger.error('cache invalidation failed', { keys, err: (err as Error).message });
  }
}

export function clearLocalCache(): void {
  memory.clear();
}
