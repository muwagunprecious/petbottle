import { requireEnv } from '../env';
import { safeEqual } from '../crypto';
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
 * Flutterwave v3 integration (secondary provider).
 * Amounts are sent/received in MAJOR units (Naira) by Flutterwave; we convert
 * to kobo at the boundary. Recurring charges use tokenized charges with the
 * card token returned on the first verified payment.
 *
 * Webhook authenticity: Flutterwave sends the "secret hash" configured in the
 * dashboard in the `verif-hash` header. We compare it in constant time AND
 * re-verify every transaction through the API before applying it.
 */
const BASE = 'https://api.flutterwave.com/v3';

export function verifyFlutterwaveHash(header: string | null, expected: string): boolean {
  if (!header || !expected) return false;
  return safeEqual(header, expected);
}

function mapStatus(s: string | undefined): NormalizedTxStatus {
  if (s === 'successful') return 'successful';
  if (s === 'failed') return 'failed';
  if (s === 'cancelled') return 'abandoned';
  return 'pending';
}

export function normalizeFlutterwaveTransaction(d: any): NormalizedTransaction {
  const card = d?.card;
  return {
    provider: 'flutterwave',
    reference: String(d?.tx_ref ?? ''),
    status: mapStatus(d?.status),
    amountKobo: Math.round(Number(d?.amount ?? 0) * 100),
    currency: String(d?.currency ?? 'NGN'),
    paidAt: d?.created_at ?? null,
    providerTransactionId: d?.id != null ? String(d.id) : null,
    channel: d?.payment_type ?? null,
    gatewayResponse: d?.processor_response ?? null,
    customerCode: d?.customer?.id != null ? String(d.customer.id) : null,
    customerEmail: d?.customer?.email ?? null,
    authorization: card?.token
      ? {
          code: String(card.token),
          signature: `${card.first_6digits ?? ''}${card.last_4digits ?? ''}${card.expiry ?? ''}`,
          last4: card.last_4digits ?? null,
          expMonth: card.expiry ? Number(String(card.expiry).split('/')[0]) : null,
          expYear: card.expiry ? 2000 + Number(String(card.expiry).split('/')[1]) : null,
          cardType: card.type ?? null,
          bank: card.issuer ?? null,
          channel: 'card',
          reusable: true,
        }
      : null,
    raw: {
      id: d?.id,
      tx_ref: d?.tx_ref,
      flw_ref: d?.flw_ref,
      status: d?.status,
      amount: d?.amount,
      currency: d?.currency,
      payment_type: d?.payment_type,
      processor_response: d?.processor_response,
      card: card ? { last_4digits: card.last_4digits, type: card.type, expiry: card.expiry, issuer: card.issuer } : undefined,
    },
  };
}

export class FlutterwaveGateway implements PaymentGateway {
  readonly provider = 'flutterwave' as const;

  private headers() {
    return { Authorization: `Bearer ${requireEnv('FLUTTERWAVE_SECRET_KEY')}`, 'Content-Type': 'application/json' };
  }

  async initialize(p: InitializeParams): Promise<InitializeResult> {
    const { status, json } = await providerFetch(`${BASE}/payments`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        tx_ref: p.reference,
        amount: p.amountKobo / 100,
        currency: 'NGN',
        redirect_url: p.callbackUrl,
        payment_options: 'card',
        customer: { email: p.email, name: p.customerName, phonenumber: p.phone },
        meta: p.metadata,
        customizations: { title: 'The Bottle & The Book', description: '12-month comic subscription' },
      }),
      timeoutMs: 15_000,
    });
    if (status >= 400 || json?.status !== 'success') {
      throw new ProviderError(json?.message || `Flutterwave initialize failed (HTTP ${status})`, status, status >= 500);
    }
    return { authorizationUrl: json.data.link, accessCode: null, reference: p.reference };
  }

  async verify(reference: string): Promise<NormalizedTransaction | null> {
    const { status, json } = await providerFetch(
      `${BASE}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`,
      { method: 'GET', headers: this.headers(), timeoutMs: 10_000, retries: 2 },
    );
    if (status === 404 || (json?.status === 'error' && /no transaction/i.test(json?.message ?? ''))) return null;
    if (status >= 400 || json?.status !== 'success') {
      throw new ProviderError(json?.message || `Flutterwave verify failed (HTTP ${status})`, status, status >= 500);
    }
    return normalizeFlutterwaveTransaction(json.data);
  }

  async chargeAuthorization(p: ChargeParams): Promise<NormalizedTransaction> {
    const { status, json } = await providerFetch(`${BASE}/tokenized-charges`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        token: p.authorizationCode,
        email: p.email,
        currency: 'NGN',
        amount: p.amountKobo / 100,
        tx_ref: p.reference,
        meta: p.metadata,
      }),
      timeoutMs: 30_000,
    });
    if (status >= 500) throw new ProviderError(`Flutterwave charge failed (HTTP ${status})`, status, true);
    if (json?.status !== 'success' || !json?.data) {
      return {
        ...normalizeFlutterwaveTransaction({ tx_ref: p.reference, amount: p.amountKobo / 100, status: 'failed' }),
        gatewayResponse: json?.message ?? `HTTP ${status}`,
      };
    }
    return normalizeFlutterwaveTransaction(json.data);
  }

  async refund(reference: string, amountKobo?: number): Promise<RefundResult> {
    const tx = await this.verify(reference);
    if (!tx?.providerTransactionId) throw new ProviderError('Transaction not found for refund', 404);
    const { status, json } = await providerFetch(`${BASE}/transactions/${tx.providerTransactionId}/refund`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(amountKobo ? { amount: amountKobo / 100 } : {}),
      timeoutMs: 15_000,
    });
    if (status >= 400 || json?.status !== 'success') {
      throw new ProviderError(json?.message || `Flutterwave refund failed (HTTP ${status})`, status, status >= 500);
    }
    const s = String(json.data?.status ?? 'pending');
    return {
      status: s === 'completed' ? 'processed' : s === 'failed' ? 'failed' : 'pending',
      providerRefundId: json.data?.id != null ? String(json.data.id) : null,
    };
  }
}
