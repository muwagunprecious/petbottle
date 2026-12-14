import { Redis, type RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from './logger';

const g = globalThis as unknown as { __bbRedis?: Redis | null; __bbRedisBullmq?: Redis | null };

function options(forBullmq: boolean): RedisOptions {
  return {
    lazyConnect: false,
    // Web requests must never hang on a dead cache: fail fast and fall back.
    maxRetriesPerRequest: forBullmq ? null : 1,
    enableOfflineQueue: forBullmq,
    connectTimeout: 3_000,
    commandTimeout: forBullmq ? undefined : 500,
    retryStrategy: (times) => Math.min(times * 200, 5_000),
  };
}

/** Shared client for cache + rate limiting. Returns null if REDIS_URL is not configured. */
export function getRedis(): Redis | null {
  if (g.__bbRedis !== undefined) return g.__bbRedis;
  const url = env().REDIS_URL;
  if (!url) {
    if (env().NODE_ENV === 'production') logger.error('REDIS_URL is not configured — caching and distributed rate limiting are disabled');
    g.__bbRedis = null;
    return null;
  }
  const client = new Redis(url, options(false));
  client.on('error', (err) => logger.warn('redis error', { err: err.message }));
  g.__bbRedis = client;
  return client;
}

/** Dedicated connection settings required by BullMQ (blocking commands, infinite retries). */
export function createBullmqConnection(): Redis {
  const url = env().REDIS_URL;
  if (!url) throw new Error('REDIS_URL is required for background jobs');
  const client = new Redis(url, options(true));
  client.on('error', (err) => logger.warn('redis (bullmq) error', { err: err.message }));
  return client;
}

export function setRedisForTests(client: Redis | null): void {
  g.__bbRedis = client;
}

export async function pingRedis(): Promise<boolean> {
  const r = getRedis();
  if (!r) return false;
  try {
    return (await r.ping()) === 'PONG';
  } catch {
    return false;
  }
}
