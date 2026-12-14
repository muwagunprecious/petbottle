import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { env } from './env';

/* ----------------------------- Token encryption ----------------------------- */

function encryptionKey(): Buffer {
  const raw = env().PAYMENT_TOKEN_ENCRYPTION_KEY;
  if (!raw) throw new Error('PAYMENT_TOKEN_ENCRYPTION_KEY is not configured');
  const key = /^[0-9a-f]{64}$/i.test(raw) ? Buffer.from(raw, 'hex') : Buffer.from(raw, 'base64');
  if (key.length !== 32) throw new Error('PAYMENT_TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes');
  return key;
}

/** AES-256-GCM. Output: v1.<iv>.<tag>.<ciphertext> (base64url). */
export function encryptSecret(plaintext: string, key: Buffer = encryptionKey()): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ['v1', iv.toString('base64url'), tag.toString('base64url'), ct.toString('base64url')].join('.');
}

export function decryptSecret(payload: string, key: Buffer = encryptionKey()): string {
  const [version, iv, tag, ct] = payload.split('.');
  if (version !== 'v1' || !iv || !tag || !ct) throw new Error('Unsupported ciphertext format');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64url'));
  decipher.setAuthTag(Buffer.from(tag, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(ct, 'base64url')), decipher.final()]).toString('utf8');
}

/* ------------------------------ Download tokens ----------------------------- */

/**
 * 256-bit random, URL-safe token. Only the SHA-256 hash is persisted, so a
 * database leak does not reveal usable download links.
 */
export function generateDownloadToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: sha256Hex(token) };
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

export function isWellFormedDownloadToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

/* --------------------------------- Signatures -------------------------------- */

export function hmacHex(algorithm: 'sha256' | 'sha512', secret: string, body: string | Buffer): string {
  return createHmac(algorithm, secret).update(body).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/** Pseudonymises an IP address for logs and rate-limit keys. */
export function hashIp(ip: string | null | undefined): string {
  const salt = env().APP_HASH_SALT ?? 'bb-dev-salt';
  return createHmac('sha256', salt).update(ip || 'unknown').digest('hex').slice(0, 32);
}

/** Payment references: prefix + random, unique and unguessable, ≤ 100 chars. */
export function newPaymentReference(prefix: 'BBI' | 'BBR' | 'BBM'): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBytes(6).toString('hex').toUpperCase()}`;
}

/**
 * Deterministic reference for a scheduled recurring charge so that a duplicated
 * job can never charge the same cycle/attempt twice (unique DB constraint + the
 * provider also rejects duplicate references).
 */
export function recurringReference(subscriptionId: string, cycle: number, attempt: number): string {
  return `BBR-${subscriptionId.replace(/-/g, '').slice(0, 20).toUpperCase()}-C${cycle}-A${attempt}`;
}
