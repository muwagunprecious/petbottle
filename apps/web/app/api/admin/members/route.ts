import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const status = (url.searchParams.get('status') || '').trim();
  const format = url.searchParams.get('format');

  const db = serviceClient();
  const [{ data: profiles }, { data: accessRows }, { data: refCodes }, { data: payments }] =
    await Promise.all([
      db
        .from('profiles')
        .select('id, full_name, email, phone, country, role, membership_status, created_at')
        .order('created_at', { ascending: false })
        .limit(500),
      db
        .from('member_access')
        .select('user_id, access_status, verified_initial_payment, verified_referral_count, activated_at'),
      db.from('referral_codes').select('user_id, code'),
      db.from('membership_payments').select('user_id, amount, payment_status'),
    ]);

  const accessMap = new Map((accessRows ?? []).map((a) => [a.user_id, a]));
  const codeMap = new Map((refCodes ?? []).map((c) => [c.user_id, c.code]));
  const paidByUser = new Map<string, number>();
  for (const p of payments ?? []) {
    if (p.payment_status === 'verified') {
      paidByUser.set(p.user_id, (paidByUser.get(p.user_id) || 0) + Number(p.amount || 0));
    }
  }

  let list = (profiles ?? []).map((p) => {
    const acc = accessMap.get(p.id);
    return {
      ...p,
      referralCode: codeMap.get(p.id) || null,
      verifiedInitialPayment: Boolean(acc?.verified_initial_payment),
      verifiedReferralCount: acc?.verified_referral_count ?? 0,
      activatedAt: acc?.activated_at || null,
      totalPaidNgn: Math.round((paidByUser.get(p.id) || 0) / 100),
    };
  });

  if (status) {
    list = list.filter((m) => m.membership_status === status);
  }
  if (q) {
    list = list.filter(
      (m) =>
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.referralCode || '').toLowerCase().includes(q)
    );
  }

  if (format === 'csv') {
    const header = 'ID,Name,Email,Role,Status,Verified Payment,Verified Referrals,Total Paid NGN,Referral Code,Joined\n';
    const csvRows = list
      .map((m) =>
        [
          m.id,
          `"${(m.full_name || '').replace(/"/g, '""')}"`,
          `"${m.email}"`,
          m.role,
          m.membership_status,
          m.verifiedInitialPayment,
          m.verifiedReferralCount,
          m.totalPaidNgn,
          m.referralCode || '',
          m.created_at,
        ].join(',')
      )
      .join('\n');

    return new NextResponse(header + csvRows, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="slumart-members-export.csv"',
      },
    });
  }

  return NextResponse.json({ ok: true, members: list });
}

const patchSchema = z.object({
  userId: z.string().uuid(),
  action: z.enum(['suspend', 'reinstate']),
  reason: z.string().trim().max(300).optional(),
});

export async function PATCH(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid request' }, { status: 400 });
  }

  const db = serviceClient();
  const { userId, action, reason } = parsed.data;

  if (action === 'suspend') {
    await Promise.all([
      db.from('profiles').update({ membership_status: 'SUSPENDED' }).eq('id', userId),
      db
        .from('member_access')
        .update({ access_status: 'SUSPENDED', suspended_at: new Date().toISOString() })
        .eq('user_id', userId),
    ]);
  } else {
    await db
      .from('member_access')
      .update({ suspended_at: null, access_status: 'REGISTERED' })
      .eq('user_id', userId);
    await db.rpc('bb_recompute_member_state', { p_user_id: userId });
  }

  await writeAuditLog(auth.profile.id, `admin.member_${action}`, 'profiles', userId, {
    reason: reason || null,
  });

  return NextResponse.json({ ok: true });
}
