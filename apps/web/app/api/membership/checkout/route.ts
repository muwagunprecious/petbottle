import { NextResponse } from 'next/server';
import { z } from 'zod';
import { RateLimits } from '@bb/core/rate-limit';
import {
  clientIp,
  enforceRateLimit,
  hashIp,
  requireAuthenticatedProfile,
  resolvePostAuthRedirect,
  writeAuditLog,
} from '@/lib/auth-membership';
import { attachReferralAttribution } from '@/lib/referrals';
import { initializeMembershipCheckout, resolveAppUrl, serviceClient } from '@/lib/server-payments';

const checkoutSchema = z.object({
  plan: z.enum(['monthly', 'yearly']).default('monthly'),
  referralCode: z.string().trim().max(24).optional().or(z.literal('')),
});

export async function POST(request: Request) {
  const limited = await enforceRateLimit(request, RateLimits.paymentInit);
  if (limited) return limited;

  const auth = await requireAuthenticatedProfile(request);
  if (!auth.ok) return auth.response;

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid checkout plan' }, { status: 400 });
  }

  const { profile } = auth;
  if (profile.member_access.verified_initial_payment) {
    return NextResponse.json({
      ok: true,
      alreadyPaid: true,
      redirectTo: resolvePostAuthRedirect(profile),
    });
  }

  if (parsed.data.referralCode) {
    await attachReferralAttribution({
      referredProfileId: profile.id,
      referralCode: parsed.data.referralCode,
      ipHash: hashIp(clientIp(request)),
    });
  }

  const amountNgn = parsed.data.plan === 'yearly' ? 12000 : 1000;
  const amountKobo = amountNgn * 100;
  const appUrl = resolveAppUrl(request);
  const db = serviceClient();

  // Optional localhost load test bypass so local concurrency benchmarks never spam Paystack live API.
  const reqHost = new URL(request.url).hostname;
  const isLocalHost = reqHost === 'localhost' || reqHost === '127.0.0.1';
  const allowMock =
    isLocalHost &&
    process.env.ALLOW_LOAD_TEST_PAYSTACK_MOCK === '1' &&
    request.headers.get('x-load-test-mock') === '1';

  let reference: string;
  let authorizationUrl: string | null = null;
  let accessCode: string | null = null;
  let paymentType: string = parsed.data.plan === 'yearly' ? 'yearly' : 'initial';

  if (allowMock) {
    reference = `BBLOAD-${profile.id.replace(/-/g, '').slice(0, 10)}-${Date.now().toString(36)}`;
  } else {
    try {
      const init = await initializeMembershipCheckout({
        profileId: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        plan: parsed.data.plan,
        amountKobo,
        appUrl,
      });
      reference = init.reference;
      authorizationUrl = init.authorizationUrl;
      accessCode = init.accessCode;
      paymentType = init.paymentType;
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Unable to start Paystack checkout' },
        { status: 502 }
      );
    }
  }

  await db.from('membership_payments').insert({
    user_id: profile.id,
    provider: 'paystack',
    provider_reference: reference,
    amount: amountKobo,
    currency: 'NGN',
    payment_status: 'pending',
    payment_type: paymentType,
    metadata: { plan: parsed.data.plan, sandboxLoadMock: allowMock },
  });

  if (profile.membership_status === 'REGISTERED' || profile.membership_status === 'REFUNDED') {
    await Promise.all([
      db.from('profiles').update({ membership_status: 'PAYMENT_PENDING' }).eq('id', profile.id),
      db.from('member_access').update({ access_status: 'PAYMENT_PENDING' }).eq('user_id', profile.id),
    ]);
  }

  await writeAuditLog(profile.id, 'membership.checkout_initialized', 'membership_payments', null, {
    reference,
    plan: parsed.data.plan,
    amountKobo,
  });

  return NextResponse.json({
    ok: true,
    reference,
    authorizationUrl,
    accessCode,
    paystackPublicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
    amountNgn,
    plan: parsed.data.plan,
    mocked: allowMock,
  });
}
