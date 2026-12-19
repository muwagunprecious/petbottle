import { z } from 'zod';

/**
 * Server environment, validated lazily on first use so that importing modules
 * during `next build` does not require production secrets to be present.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_APP_URL: z.url().default('http://localhost:3000'),

  DATABASE_URL: z.string().optional(),
  DIRECT_DATABASE_URL: z.string().optional(),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),
  DB_STATEMENT_TIMEOUT_MS: z.coerce.number().int().min(500).max(120_000).default(8_000),
  DB_CONNECTION_TIMEOUT_MS: z.coerce.number().int().min(500).max(60_000).default(5_000),
  DB_SSL: z.enum(['require', 'no-verify', 'disable']).default('require'),

  REDIS_URL: z.string().optional(),

  NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),

  PAYMENT_PROVIDER: z.enum(['paystack', 'flutterwave']).default('paystack'),
  PAYSTACK_SECRET_KEY: z.string().optional(),
  PAYSTACK_PUBLIC_KEY: z.string().optional(),
  PAYSTACK_BASE_URL: z.url().default('https://api.paystack.co'),
  FLUTTERWAVE_SECRET_KEY: z.string().optional(),
  FLUTTERWAVE_PUBLIC_KEY: z.string().optional(),
  FLUTTERWAVE_WEBHOOK_HASH: z.string().optional(),

  /** 32-byte key (base64 or hex) used to encrypt stored provider authorization tokens. */
  PAYMENT_TOKEN_ENCRYPTION_KEY: z.string().optional(),
  /** Secret used to hash IPs for audit/rate-limit keys. */
  APP_HASH_SALT: z.string().optional(),

  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default('The Bottle & The Book <no-reply@example.org>'),
  SUPPORT_EMAIL: z.string().default('support@example.org'),

  SENTRY_DSN: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  /** Set to "true" only in load-test environments: rejects real money and live keys. */
  LOAD_TEST_MODE: z.enum(['true', 'false']).default('false'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

export function env(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid server environment: ${issues}`);
  }
  const e = parsed.data;
  if (e.LOAD_TEST_MODE === 'true' && e.PAYSTACK_SECRET_KEY?.startsWith('sk_live_')) {
    throw new Error('LOAD_TEST_MODE=true cannot be combined with a live Paystack secret key.');
  }
  cached = e;
  return e;
}

/** For tests only. */
export function resetEnvCache(): void {
  cached = null;
}

export function requireEnv<K extends keyof ServerEnv>(key: K): NonNullable<ServerEnv[K]> {
  const value = env()[key];
  if (value === undefined || value === null || value === '') {
    throw new Error(`Missing required environment variable ${String(key)}`);
  }
  return value as NonNullable<ServerEnv[K]>;
}
