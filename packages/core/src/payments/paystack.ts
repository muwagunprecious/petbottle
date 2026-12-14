import { env, requireEnv } from '../env';
import { hmacHex, safeEqual } from '../crypto';
import {
  ProviderError,
  providerFetch,
  type ChargeParams,
  type InitializeParams,
  type InitializeResult,
  type NormalizedTransaction,
  type NormalizedTxStatus,
  type PaymentGateway,
  type RefundResult,
} from './gateway';

/**
 * Paystack integration.
 *
 * Recurring billing strategy: Paystack "Recurring Charges" — the first payment
 * is made through Paystack Checkout (card details are entered on Paystack's
 * PCI-DSS hosted page, never on our servers). Paystack returns a reusable
 * `authorization_code` which we encrypt at rest and use with
 * POST /transaction/charge_authorization for each subsequent monthly cycle.
 *
 * We use this rather than Paystack Plans/Subscriptions because:
 *   - Custom monthly amounts would otherwise require one Plan per amount.
 *   - We need exact control of the 12-payment limit, retry policy and the
 *     deterministic per-cycle reference that makes duplicate charges impossible.
 */

export function verifyPaystackSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !/^[0-9a-f]{128}$/i.test(signature)) return false;
  return safeEqual(hmacHex('sha512', secret, rawBody), signature.toLowerCase());
}

function mapStatus(s: string | undefined): NormalizedTxStatus {
  switch (s) {
    case 'success':
      return 'successful';
    case 'failed':
      return 'failed';
    case 'abandoned':
      return 'abandoned';
    case 'reversed':
      return 'reversed';
    default:
      // 'ongoing', 'pending', 'processing', 'queued', 'send_otp', 'send_pin' ...
      return 'pending';
  }
}

export function normalizePaystackTransaction(data: any): NormalizedTransaction {
  const auth = data?.authorization;
  const { authorization: _omit, ...rest } = data ?? {};
  const safeAuth = auth
    ? {
        last4: auth.last4 ?? null,
        exp_month: auth.exp_month ?? null,
        exp_year: auth.exp_year ?? null,
        card_type: auth.card_type ?? null,
        bank: auth.bank ?? null,
        channel: auth.channel ?? null,
        reusable: !!auth.reusable,
        signature: auth.signature ?? null,
      }
    : null;
  return {
    provider: 'paystack',
    reference: String(data?.reference ?? ''),
    status: mapStatus(data?.status),
    amountKobo: Number(data?.amount ?? 0),
    currency: String(data?.currency ?? 'NGN'),
    paidAt: data?.paid_at ?? data?.paidAt ?? null,
    providerTransactionId: data?.id != null ? String(data.id) : null,
    channel: data?.channel ?? null,
    gatewayResponse: data?.gateway_response ?? null,
    customerCode: data?.customer?.customer_code ?? null,
    customerEmail: data?.customer?.email ?? null,
    authorization:
      auth?.authorization_code && auth?.signature
        ? {
            code: String(auth.authorization_code),
            signature: String(auth.signature),
            last4: auth.last4 ?? null,
            expMonth: auth.exp_month ? Number(auth.exp_month) : null,
            expYear: auth.exp_year ? Number(auth.exp_year) : null,
            cardType: auth.card_type ? String(auth.card_type).trim() : null,
            bank: auth.bank ?? null,
            channel: auth.channel ?? null,
            reusable: !!auth.reusable,
          }
        : null,
    raw: {
      id: rest.id,
      status: rest.status,
      reference: rest.reference,
      amount: rest.amount,
      currency: rest.currency,
      paid_at: rest.paid_at,
      channel: rest.channel,
      gateway_response: rest.gateway_response,
      fees: rest.fees,
      customer: rest.customer ? { customer_code: rest.customer.customer_code, email: rest.customer.email } : undefined,
      metadata: rest.metadata,
      authorization: safeAuth,
    },
  };
}

export class PaystackGateway implements PaymentGateway {
  readonly provider = 'paystack' as const;

  private get base() {
    return env().PAYSTACK_BASE_URL;
  }

  private headers() {
    return {
      Authorization: `Bearer ${requireEnv('PAYSTACK_SECRET_KEY')}`,
      'Content-Type': 'application/json',
    };
  }

  async initialize(p: InitializeParams): Promise<InitializeResult> {
    const { status, json } = await providerFetch(`${this.base}/transaction/initialize`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        email: p.email,
        amount: p.amountKobo,
        currency: 'NGN',
        reference: p.reference,
        callback_url: p.callbackUrl,
        // Card is required so that the authorization can be reused for monthly charges.
        channels: ['card'],
        metadata: {
          ...p.metadata,
          custom_fields: [
            { display_name: 'Campaign', variable_name: 'campaign', value: 'The Bottle & The Book' },
            { display_name: 'Duration', variable_name: 'duration', value: '12 monthly payments' },
          ],
        },
      }),
      timeoutMs: 15_000,
      retries: 0, // POST: never blindly retry; reference uniqueness protects us if the caller retries.
    });
    if (status >= 400 || !json?.status) {
      throw new ProviderError(json?.message || `Paystack initialize failed (HTTP ${status})`, status, status >= 500);
    }
    return {
      authorizationUrl: json.data.authorization_url,
      accessCode: json.data.access_code ?? null,
      reference: json.data.reference ?? p.reference,
    };
  }

  async verify(reference: string): Promise<NormalizedTransaction | null> {
    const { status, json } = await providerFetch(
      `${this.base}/transaction/verify/${encodeURIComponent(reference)}`,
      { method: 'GET', headers: this.headers(), timeoutMs: 10_000, retries: 2 },
    );
    if (status === 404 || (status === 400 && /not found/i.test(json?.message ?? ''))) return null;
    if (status >= 400 || !json?.status) {
      throw new ProviderError(json?.message || `Paystack verify failed (HTTP ${status})`, status, status >= 500);
    }
    return normalizePaystackTransaction(json.data);
  }

  async chargeAuthorization(p: ChargeParams): Promise<NormalizedTransaction> {
    const { status, json } = await providerFetch(`${this.base}/transaction/charge_authorization`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        email: p.email,
        amount: p.amountKobo,
        currency: 'NGN',
        authorization_code: p.authorizationCode,
        reference: p.reference,
        metadata: p.metadata,
      }),
      timeoutMs: 30_000,
      retries: 0,
    });
    if (status >= 500) throw new ProviderError(`Paystack charge failed (HTTP ${status})`, status, true);
    if (!json?.status || !json?.data) {
      // 4xx: e.g. duplicate reference, invalid authorization. Represent as failed with reason.
      return {
        ...normalizePaystackTransaction({ reference: p.reference, amount: p.amountKobo, status: 'failed' }),
        gatewayResponse: json?.message ?? `HTTP ${status}`,
      };
    }
    return normalizePaystackTransaction(json.data);
  }

  async refund(reference: string, amountKobo?: number): Promise<RefundResult> {
    const { status, json } = await providerFetch(`${this.base}/refund`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ transaction: reference, ...(amountKobo ? { amount: amountKobo } : {}) }),
      timeoutMs: 15_000,
      retries: 0,
    });
    if (status >= 400 || !json?.status) {
      throw new ProviderError(json?.message || `Paystack refund failed (HTTP ${status})`, status, status >= 500);
    }
    const s = String(json.data?.status ?? 'pending');
    return {
      status: s === 'processed' ? 'processed' : s === 'failed' ? 'failed' : 'pending',
      providerRefundId: json.data?.id != null ? String(json.data.id) : null,
    };
  }
}
