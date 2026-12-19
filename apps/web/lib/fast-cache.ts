import { Redis } from 'ioredis';

const CACHE_VERSION = 'v1';
const cacheKey = (key: string) => `bb:${CACHE_VERSION}:public:${key}`;

const g = globalThis as unknown as {
  __bbWebRedis?: Redis | null;
  __bbWebMemCache?: Map<string, { value: unknown; expires: number }>;
  __bbWebInflight?: Map<string, Promise<unknown>>;
  __bbWebRateMap?: Map<string, { count: number; reset: number }>;
};

const memCache = (g.__bbWebMemCache ??= new Map());
const inflight = (g.__bbWebInflight ??= new Map());
const rateMap = (g.__bbWebRateMap ??= new Map());

function getOptionalRedis(): Redis | null {
  if (g.__bbWebRedis !== undefined) return g.__bbWebRedis;
  const url = process.env.REDIS_URL;
  if (!url) {
    g.__bbWebRedis = null;
    return null;
  }
  const client = new Redis(url, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 2500,
    commandTimeout: 500,
    retryStrategy: (times) => Math.min(times * 250, 5000),
  });
  client.on('error', () => undefined);
  g.__bbWebRedis = client;
  return client;
}

export async function cachedPublic<T>(
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>
): Promise<T> {
  const fullKey = cacheKey(key);
  const hitLocal = memCache.get(fullKey);
  if (hitLocal && hitLocal.expires > Date.now()) {
    return hitLocal.value as T;
  }

  const pending = inflight.get(fullKey);
  if (pending) return pending as Promise<T>;

  const run = (async () => {
    const redis = getOptionalRedis();
    if (redis) {
      try {
        const hit = await redis.get(fullKey);
        if (hit !== null) {
          const parsed = JSON.parse(hit) as T;
          memCache.set(fullKey, { value: parsed, expires: Date.now() + 2000 });
          return parsed;
        }
      } catch {
        // fail open cleanly
      }
    }

    const fresh = await loader();
    if (memCache.size > 5000) memCache.clear();
    memCache.set(fullKey, { value: fresh, expires: Date.now() + Math.min(ttlSeconds, 10) * 1000 });

    if (redis) {
      redis.set(fullKey, JSON.stringify(fresh), 'EX', ttlSeconds).catch(() => undefined);
    }
    return fresh;
  })().finally(() => {
    inflight.delete(fullKey);
  });

  inflight.set(fullKey, run);
  return run;
}

export async function invalidatePublicCache(key: string): Promise<void> {
  const fullKey = cacheKey(key);
  memCache.delete(fullKey);
  const redis = getOptionalRedis();
  if (redis) {
    await redis.del(fullKey).catch(() => undefined);
  }
}

export interface SimpleRateRule {
  name: string;
  limit: number;
  windowSec: number;
}

export async function checkRateLimit(
  rule: SimpleRateRule,
  identifier: string
): Promise<{ allowed: boolean; remaining: number; resetSec: number }> {
  const key = `bb:rl:${rule.name}:${identifier}`;
  const redis = getOptionalRedis();
  if (redis) {
    try {
      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, rule.windowSec);
      return {
        allowed: count <= rule.limit,
        remaining: Math.max(0, rule.limit - count),
        resetSec: rule.windowSec,
      };
    } catch {
      // degrade gracefully to in-memory limiter
    }
  }

  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || entry.reset <= now) {
    if (rateMap.size > 50000) rateMap.clear();
    rateMap.set(key, { count: 1, reset: now + rule.windowSec * 1000 });
    return { allowed: true, remaining: rule.limit - 1, resetSec: rule.windowSec };
  }
  entry.count++;
  return {
    allowed: entry.count <= rule.limit,
    remaining: Math.max(0, rule.limit - entry.count),
    resetSec: Math.max(1, Math.ceil((entry.reset - now) / 1000)),
  };
}
