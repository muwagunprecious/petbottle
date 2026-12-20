import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createHmac, timingSafeEqual } from 'node:crypto';

let cachedServiceClient: SupabaseClient | null = null;

/** Service-role client (cached per process). Server-only: bypasses RLS. */
export function serviceClient(): SupabaseClient {
  if (cachedServiceClient) return cachedServiceClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_URL missing');
  cachedServiceClient = createClient(url, key, { auth: { persistSession: false } });
  return cachedServiceClient;
}

const DEFAULT_PRODUCTION_URL = 'https://petbottle-4kn7.vercel.app';

/**
 * Resolves the canonical public app URL without a trailing slash.
 * Ignores placeholder values like "your-vercel-domain.vercel.app" so Paystack
 * callbacks and QR codes always point to the real live domain.
 */
export function resolveAppUrl(request?: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, '');
  const isPlaceholder = !configured || /your-vercel-domain|your-domain|example\.com/i.test(configured);
  if (!isPlaceholder && configured) return configured;

  if (request) {
    const reqOrigin = new URL(request.url).origin.replace(/\/+$/, '');
    if (reqOrigin && !/localhost|127\.0\.0\.1/i.test(reqOrigin)) return reqOrigin;
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  return DEFAULT_PRODUCTION_URL;
}

export function paystackSecret() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error('PAYSTACK_SECRET_KEY missing');
  return key;
}

export function verifyPaystackSignature(rawBody: string, signature: string | null) {
  if (!signature) return false;
  const expected = createHmac('sha512', paystackSecret()).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature.toLowerCase());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function initializePaystackCheckout(params: {
  registrationId: string;
  email: string;
  fullName: string;
  amountKobo: number;
  appUrl: string;
  billingPlan?: 'monthly' | 'yearly';
  monthlyAmountKobo?: number;
}) {
  const reference = `BB-${params.registrationId.replace(/-/g, '')}-${Date.now().toString(36)}`;
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${paystackSecret()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      currency: 'NGN',
      reference,
      callback_url: `${params.appUrl}/referral?registration=${params.registrationId}`,
      metadata: {
        type: 'registration',
        registration_id: params.registrationId,
        full_name: params.fullName,
        billing_plan: params.billingPlan ?? 'monthly',
        monthly_amount_kobo: params.monthlyAmountKobo ?? params.amountKobo,
      },
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status || !json?.data?.authorization_url) {
    throw new Error(json?.message || 'Could not start payment.');
  }
  return { authorizationUrl: json.data.authorization_url as string, reference };
}

export async function initializeDonationCheckout(params: {
  donationId: string;
  email: string;
  fullName: string;
  amountKobo: number;
  appUrl: string;
}) {
  const reference = `BBD-${params.donationId.replace(/-/g, '')}-${Date.now().toString(36)}`;
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${paystackSecret()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      currency: 'NGN',
      reference,
      callback_url: `${params.appUrl}/donate/thank-you?donation=${params.donationId}`,
      metadata: { type: 'donation', donation_id: params.donationId, full_name: params.fullName },
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status || !json?.data?.authorization_url) {
    throw new Error(json?.message || 'Could not start donation payment.');
  }
  return { authorizationUrl: json.data.authorization_url as string, reference };
}

export async function initializeArtworkCheckout(params: {
  orderId: string;
  email: string;
  fullName: string;
  artworkTitle: string;
  amountKobo: number;
  appUrl: string;
}) {
  const reference = `BBA-${params.orderId.replace(/-/g, '')}-${Date.now().toString(36)}`;
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${paystackSecret()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      currency: 'NGN',
      reference,
      callback_url: `${params.appUrl}/artwork/receipt?order=${params.orderId}`,
      metadata: {
        type: 'artwork',
        order_id: params.orderId,
        artwork_title: params.artworkTitle,
        full_name: params.fullName,
      },
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status || !json?.data?.authorization_url) {
    throw new Error(json?.message || 'Could not start portrait payment.');
  }
  return { authorizationUrl: json.data.authorization_url as string, reference };
}

export async function initializeMembershipCheckout(params: {
  profileId: string;
  email: string;
  fullName: string;
  plan: 'monthly' | 'yearly';
  amountKobo: number;
  appUrl: string;
  callbackPath?: string;
}) {
  const shortId = params.profileId.replace(/-/g, '').slice(0, 12);
  const reference = `BBM-${shortId}-${Date.now().toString(36)}`;
  const paymentType = params.plan === 'yearly' ? 'yearly' : 'initial';
  const callbackPath = params.callbackPath || '/slumfilms?verify=1';

  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${paystackSecret()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      currency: 'NGN',
      reference,
      callback_url: `${params.appUrl}${callbackPath}`,
      metadata: {
        type: 'membership',
        user_id: params.profileId,
        payment_type: paymentType,
        plan: params.plan,
        full_name: params.fullName,
      },
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status || !json?.data?.authorization_url) {
    throw new Error(json?.message || 'Could not start membership payment.');
  }
  return {
    authorizationUrl: json.data.authorization_url as string,
    accessCode: (json.data.access_code as string) || null,
    reference,
    paymentType,
  };
}

export async function handleMembershipRefund(reference: string) {
  const db = serviceClient();
  await db.rpc('bb_handle_membership_refund', { p_reference: reference });
  await db.from('audit_logs').insert({
    action: 'membership.payment_refunded',
    entity_type: 'membership_payments',
    metadata: { reference },
  });
}

export type ConfirmResult =
  | {
      ok: true;
      kind: 'registration' | 'donation' | 'artwork' | 'membership';
      referralCode: string | null;
      alreadyConfirmed: boolean;
      status?: string;
    }
  | { ok: false; reason: string };

/**
 * Asks Paystack (never trusts the browser) whether `reference` was paid, then
 * confirms the membership payment, registration, artwork order, or one-off donation.
 * Idempotent: safe to call from the redirect page AND the webhook.
 */
export async function verifyAndConfirm(reference: string): Promise<ConfirmResult> {
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${paystackSecret()}` },
    cache: 'no-store',
  });
  const json = await res.json().catch(() => null);
  const tx = json?.data;
  if (!res.ok || !json?.status || !tx) return { ok: false, reason: 'Transaction not found at Paystack.' };
  if (tx.status !== 'success') return { ok: false, reason: `Payment is ${tx.status}.` };
  if (tx.currency !== 'NGN') return { ok: false, reason: 'Unexpected currency.' };

  if (tx.metadata?.type === 'membership' && typeof tx.metadata?.user_id === 'string') {
    const amountKobo = Number(tx.amount);
    if (!Number.isFinite(amountKobo) || amountKobo < 100000) {
      return { ok: false, reason: 'Payment amount is below the ₦1,000 qualifying threshold.' };
    }
    const db = serviceClient();
    const { data, error } = await db.rpc('bb_confirm_membership_payment', {
      p_user_id: tx.metadata.user_id,
      p_reference: reference,
      p_amount: amountKobo,
      p_payment_type: typeof tx.metadata?.payment_type === 'string' ? tx.metadata.payment_type : 'initial',
      p_metadata: {
        channel: tx.channel ?? null,
        paid_at: tx.paid_at ?? null,
        gateway_response: tx.gateway_response ?? null,
        plan: tx.metadata?.plan ?? 'monthly',
      },
    });
    if (error) return { ok: false, reason: error.message };
    await db.from('audit_logs').insert({
      actor_id: tx.metadata.user_id,
      action: 'membership.payment_verified',
      entity_type: 'membership_payments',
      entity_id: data?.payment_id ?? null,
      metadata: { reference, amountKobo, status: data?.access_status ?? null },
    });
    return {
      ok: true,
      kind: 'membership',
      referralCode: data?.referral_code ?? null,
      alreadyConfirmed: !!data?.already_confirmed,
      status: data?.access_status ?? undefined,
    };
  }

  if (tx.metadata?.type === 'artwork' && typeof tx.metadata?.order_id === 'string') {
    const { data, error } = await serviceClient().rpc('confirm_artwork_order', {
      p_order_id: tx.metadata.order_id,
      p_reference: reference,
      p_amount_kobo: Number(tx.amount),
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true, kind: 'artwork', referralCode: null, alreadyConfirmed: !!data?.already_confirmed };
  }

  if (tx.metadata?.type === 'donation' && typeof tx.metadata?.donation_id === 'string') {
    const { data, error } = await serviceClient().rpc('confirm_donation_payment', {
      p_donation_id: tx.metadata.donation_id,
      p_reference: reference,
      p_amount_kobo: Number(tx.amount),
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true, kind: 'donation', referralCode: null, alreadyConfirmed: !!data?.already_confirmed };
  }

  const registrationId = tx.metadata?.registration_id;
  if (typeof registrationId !== 'string') return { ok: false, reason: 'Transaction is not linked to a registration or donation.' };

  const { data, error } = await serviceClient().rpc('confirm_registration_payment', {
    p_registration_id: registrationId,
    p_reference: reference,
    p_amount_kobo: Number(tx.amount),
  });
  if (error) return { ok: false, reason: error.message };
  return { ok: true, kind: 'registration', referralCode: data?.referral_code ?? null, alreadyConfirmed: !!data?.already_confirmed };
}
