import { getRedis } from './redis';
import { logger } from './logger';

export interface RateLimitRule {
  /** Logical bucket name, e.g. "login". */
  name: string;
  /** Max requests per window. */
  limit: number;
  /** Window length in seconds. */
  windowSec: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetSec: number;
  limit: number;
}

export const RateLimits = {
  login: { name: 'login', limit: 10, windowSec: 300 },
  register: { name: 'register', limit: 5, windowSec: 3600 },
  passwordReset: { name: 'pwreset', limit: 5, windowSec: 3600 },
  paymentInit: { name: 'payinit', limit: 10, windowSec: 600 },
  paymentVerify: { name: 'payverify', limit: 30, windowSec: 600 },
  subscriptionCreate: { name: 'subcreate', limit: 10, windowSec: 600 },
  publicApi: { name: 'public', limit: 300, windowSec: 60 },
  authedApi: { name: 'authed', limit: 120, windowSec: 60 },
  admin: { name: 'admin', limit: 300, windowSec: 60 },
  adminWrite: { name: 'adminw', limit: 60, windowSec: 60 },
  download: { name: 'download', limit: 20, windowSec: 3600 },
  webhook: { name: 'webhook', limit: 600, windowSec: 60 },
} satisfies Record<string, RateLimitRule>;

// Sliding-window approximation using two fixed windows (weighted), atomic in Lua.
const SCRIPT = `
local current = KEYS[1]
local previous = KEYS[2]
local limit = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local elapsed = tonumber(ARGV[3])
local prev = tonumber(redis.call('GET', previous) or '0')
local cur = tonumber(redis.call('GET', current) or '0')
local weighted = prev * ((window - elapsed) / window) + cur
if weighted >= limit then
  return {0, cur, prev}
end
cur = redis.call('INCR', current)
if cur == 1 then redis.call('EXPIRE', current, window * 2) end
return {1, cur, prev}
`;

// Degraded-mode fallback when Redis is unreachable: per-instance fixed window.
const local = new Map<string, { count: number; reset: number }>();

function localLimit(key: string, rule: RateLimitRule): RateLimitResult {
  const now = Date.now();
  const entry = local.get(key);
  if (!entry || entry.reset <= now) {
    local.set(key, { count: 1, reset: now + rule.windowSec * 1000 });
    if (local.size > 50_000) local.clear();
    return { allowed: true, remaining: rule.limit - 1, resetSec: rule.windowSec, limit: rule.limit };
  }
  entry.count++;
  return {
    allowed: entry.count <= rule.limit,
    remaining: Math.max(0, rule.limit - entry.count),
    resetSec: Math.ceil((entry.reset - now) / 1000),
    limit: rule.limit,
  };
}

export async function rateLimit(rule: RateLimitRule, identifier: string): Promise<RateLimitResult> {
  const key = `bb:rl:${rule.name}:${identifier}`;
  const redis = getRedis();
  if (!redis) return localLimit(key, rule);

  const nowSec = Math.floor(Date.now() / 1000);
  const windowIndex = Math.floor(nowSec / rule.windowSec);
  const elapsed = nowSec - windowIndex * rule.windowSec;
  try {
    const [allowed, cur] = (await redis.eval(
      SCRIPT,
      2,
      `${key}:${windowIndex}`,
      `${key}:${windowIndex - 1}`,
      rule.limit,
      rule.windowSec,
      elapsed,
    )) as [number, number, number];
    return {
      allowed: allowed === 1,
      remaining: Math.max(0, rule.limit - cur),
      resetSec: rule.windowSec - elapsed,
      limit: rule.limit,
    };
  } catch (err) {
    logger.warn('rate limiter degraded to local mode', { err: (err as Error).message });
    return localLimit(key, rule);
  }
}
