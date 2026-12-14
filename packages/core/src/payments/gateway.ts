import type { PaymentProvider } from '@bb/shared';

export type NormalizedTxStatus = 'successful' | 'failed' | 'pending' | 'abandoned' | 'reversed';

export interface NormalizedAuthorization {
  code: string;
  signature: string;
  last4: string | null;
  expMonth: number | null;
  expYear: number | null;
  cardType: string | null;
  bank: string | null;
  channel: string | null;
  reusable: boolean;
}

export interface NormalizedTransaction {
  provider: PaymentProvider;
  reference: string;
  status: NormalizedTxStatus;
  amountKobo: number;
  currency: string;
  paidAt: string | null;
  providerTransactionId: string | null;
  channel: string | null;
  gatewayResponse: string | null;
  customerCode: string | null;
  customerEmail: string | null;
  authorization: NormalizedAuthorization | null;
  /** Sanitised provider payload (no authorization tokens) for the audit trail. */
  raw: Record<string, unknown>;
}

export interface InitializeParams {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  customerName?: string;
  phone?: string;
  metadata: Record<string, unknown>;
}

export interface InitializeResult {
  authorizationUrl: string;
  accessCode: string | null;
  reference: string;
}

export interface ChargeParams {
  email: string;
  amountKobo: number;
  authorizationCode: string;
  reference: string;
  metadata: Record<string, unknown>;
}

export interface RefundResult {
  status: 'pending' | 'processed' | 'failed';
  providerRefundId: string | null;
}

export interface PaymentGateway {
  readonly provider: PaymentProvider;
  initialize(p: InitializeParams): Promise<InitializeResult>;
  verify(reference: string): Promise<NormalizedTransaction | null>;
  chargeAuthorization(p: ChargeParams): Promise<NormalizedTransaction>;
  refund(reference: string, amountKobo?: number): Promise<RefundResult>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly httpStatus?: number,
    public readonly retryable = false,
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}

/** fetch with timeout + bounded retries (only for idempotent operations). */
export async function providerFetch(
  url: string,
  init: RequestInit & { timeoutMs?: number; retries?: number },
): Promise<{ status: number; json: any }> {
  const retries = init.retries ?? 0;
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), init.timeoutMs ?? 15_000);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      const text = await res.text();
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = { raw: text.slice(0, 500) };
      }
      if (res.status >= 500 && attempt < retries) {
        lastErr = new ProviderError(`Provider HTTP ${res.status}`, res.status, true);
      } else {
        return { status: res.status, json };
      }
    } catch (err) {
      lastErr = err;
      if (attempt >= retries) break;
    } finally {
      clearTimeout(timer);
    }
    await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
  }
  throw lastErr instanceof ProviderError
    ? lastErr
    : new ProviderError(`Provider request failed: ${(lastErr as Error)?.message ?? 'unknown'}`, undefined, true);
}
