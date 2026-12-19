import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();
  const [{ data: referrals }, { data: profiles }, { data: codes }] = await Promise.all([
    db
      .from('referrals')
      .select(
        'id, referrer_user_id, referred_user_id, referral_code_id, attribution_date, referral_status, fraud_flag, fraud_reason, verified_at, qualifying_payment_id'
      )
      .order('created_at', { ascending: false })
      .limit(300),
    db.from('profiles').select('id, full_name, email, membership_status'),
    db.from('referral_codes').select('id, code'),
  ]);

  const pMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  const cMap = new Map((codes ?? []).map((c) => [c.id, c.code]));

  const rows = (referrals ?? []).map((r) => ({
    ...r,
    code: cMap.get(r.referral_code_id) || null,
    referrer: pMap.get(r.referrer_user_id) || null,
    referred: pMap.get(r.referred_user_id) || null,
  }));

  return NextResponse.json({ ok: true, referrals: rows });
}

const reviewSchema = z.object({
  referralId: z.string().uuid(),
  action: z.enum(['reject', 'restore', 'flag_fraud', 'clear_fraud']),
  reason: z.string().trim().min(3, 'Audit reason is required').max(300),
});

export async function PATCH(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
  }

  const db = serviceClient();
  const { referralId, action, reason } = parsed.data;

  const { data: ref } = await db
    .from('referrals')
    .select('id, referrer_user_id, qualifying_payment_id, referral_status')
    .eq('id', referralId)
    .maybeSingle();

  if (!ref) {
    return NextResponse.json({ error: 'Referral record not found' }, { status: 404 });
  }

  if (action === 'reject') {
    await db
      .from('referrals')
      .update({ referral_status: 'REJECTED', fraud_flag: true, fraud_reason: reason })
      .eq('id', referralId);
  } else if (action === 'flag_fraud') {
    await db
      .from('referrals')
      .update({ fraud_flag: true, fraud_reason: reason })
      .eq('id', referralId);
  } else if (action === 'clear_fraud') {
    await db
      .from('referrals')
      .update({ fraud_flag: false, fraud_reason: null })
      .eq('id', referralId);
  } else if (action === 'restore') {
    await db
      .from('referrals')
      .update({
        fraud_flag: false,
        fraud_reason: null,
        referral_status: ref.qualifying_payment_id ? 'VERIFIED' : 'PENDING_PAYMENT',
      })
      .eq('id', referralId);
  }

  await db.rpc('bb_recompute_member_state', { p_user_id: ref.referrer_user_id });

  await writeAuditLog(auth.profile.id, `admin.referral_${action}`, 'referrals', referralId, {
    reason,
    referrerUserId: ref.referrer_user_id,
  });

  return NextResponse.json({ ok: true });
}
