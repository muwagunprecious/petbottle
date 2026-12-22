import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminGrantMap, setAdminGrant } from '@/lib/admin-grants';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const status = (url.searchParams.get('status') || '').trim();
  const segment = (url.searchParams.get('segment') || '').trim();
  const format = url.searchParams.get('format');

  const db = serviceClient();
  const [
    { data: profiles },
    { data: accessRows },
    { data: refCodes },
    { data: payments },
    { data: referrals },
    grantMap,
  ] = await Promise.all([
    db
      .from('profiles')
      .select('id, full_name, email, phone, country, role, membership_status, created_at')
      .order('created_at', { ascending: false })
      .limit(1000),
    db
      .from('member_access')
      .select('user_id, access_status, verified_initial_payment, verified_referral_count, activated_at, suspended_at'),
    db.from('referral_codes').select('user_id, code'),
    db.from('membership_payments').select('user_id, amount, payment_status'),
    db
      .from('referrals')
      .select('id, referrer_user_id, referred_user_id, referral_status, fraud_flag, attribution_date, verified_at')
      .order('created_at', { ascending: false }),
    getAdminGrantMap(db),
  ]);

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  const accessMap = new Map((accessRows ?? []).map((a) => [a.user_id, a]));
  const codeMap = new Map((refCodes ?? []).map((c) => [c.user_id, c.code]));
  const paidByUser = new Map<string, number>();

  for (const p of payments ?? []) {
    if (p.payment_status === 'verified') {
      paidByUser.set(p.user_id, (paidByUser.get(p.user_id) || 0) + Number(p.amount || 0));
    }
  }

  const referredByReferrer = new Map<
    string,
    Array<{
      id: string;
      referredUserId: string;
      fullName: string;
      email: string;
      referralStatus: string;
      fraudFlag: boolean;
      verifiedAt: string | null;
    }>
  >();
  const referrerOfUser = new Map<string, { id: string; fullName: string; email: string }>();

  for (const r of referrals ?? []) {
    const referredProfile = profileMap.get(r.referred_user_id);
    const referrerProfile = profileMap.get(r.referrer_user_id);

    const arr = referredByReferrer.get(r.referrer_user_id) ?? [];
    arr.push({
      id: r.id,
      referredUserId: r.referred_user_id,
      fullName: referredProfile?.full_name || 'Member',
      email: referredProfile?.email || '—',
      referralStatus: r.referral_status,
      fraudFlag: Boolean(r.fraud_flag),
      verifiedAt: r.verified_at || null,
    });
    referredByReferrer.set(r.referrer_user_id, arr);

    if (referrerProfile) {
      referrerOfUser.set(r.referred_user_id, {
        id: referrerProfile.id,
        fullName: referrerProfile.full_name,
        email: referrerProfile.email,
      });
    }
  }

  const fullList = (profiles ?? []).map((p) => {
    const acc = accessMap.get(p.id);
    const referredPeople = referredByReferrer.get(p.id) ?? [];
    const verifiedRowsCount = referredPeople.filter(
      (rp) => rp.referralStatus === 'VERIFIED' && !rp.fraudFlag
    ).length;
    const pendingReferralsCount = referredPeople.filter(
      (rp) => rp.referralStatus === 'PENDING_PAYMENT'
    ).length;

    const totalReferralsCount = referredPeople.length;
    const verifiedReferralCount = Math.max(acc?.verified_referral_count ?? 0, verifiedRowsCount);
    const verifiedInitialPayment = Boolean(acc?.verified_initial_payment);
    const manualAccessGranted = Boolean(grantMap[p.id]);
    const isSuspended =
      p.membership_status === 'SUSPENDED' || acc?.access_status === 'SUSPENDED';

    const paidAndCompleted =
      !isSuspended && verifiedInitialPayment && verifiedReferralCount >= 3;

    const hasSlumFilmsAccess =
      p.role === 'admin' ||
      (!isSuspended &&
        (manualAccessGranted ||
          (p.membership_status === 'ACTIVE' &&
            acc?.access_status === 'ACTIVE' &&
            verifiedInitialPayment &&
            verifiedReferralCount >= 3)));

    const accessSegment:
      | 'suspended'
      | 'completed'
      | 'granted'
      | 'paid_waiting'
      | 'no_access_unpaid' = isSuspended
      ? 'suspended'
      : paidAndCompleted
      ? 'completed'
      : manualAccessGranted
      ? 'granted'
      : verifiedInitialPayment
      ? 'paid_waiting'
      : 'no_access_unpaid';

    return {
      ...p,
      referralCode: codeMap.get(p.id) || null,
      verifiedInitialPayment,
      verifiedReferralCount,
      totalReferralsCount,
      pendingReferralsCount,
      referredPeople,
      referredBy: referrerOfUser.get(p.id) || null,
      manualAccessGranted,
      grantInfo: grantMap[p.id] || null,
      hasSlumFilmsAccess,
      paidAndCompleted,
      accessSegment,
      activatedAt: acc?.activated_at || null,
      totalPaidNgn: Math.round((paidByUser.get(p.id) || 0) / 100),
    };
  });

  const counts = {
    total: fullList.length,
    paidAndCompleted: fullList.filter((m) => m.paidAndCompleted).length,
    hasReferrals: fullList.filter((m) => m.totalReferralsCount > 0).length,
    paidWaiting: fullList.filter((m) => m.accessSegment === 'paid_waiting').length,
    noAccessYet: fullList.filter((m) => !m.hasSlumFilmsAccess).length,
    hasAccess: fullList.filter((m) => m.hasSlumFilmsAccess).length,
    suspended: fullList.filter((m) => m.accessSegment === 'suspended').length,
  };

  let list = fullList;
  if (segment === 'paid_completed') {
    list = list.filter((m) => m.paidAndCompleted);
  } else if (segment === 'has_referrals') {
    list = list
      .filter((m) => m.totalReferralsCount > 0)
      .sort((a, b) => b.totalReferralsCount - a.totalReferralsCount || b.verifiedReferralCount - a.verifiedReferralCount);
  } else if (segment === 'paid_waiting') {
    list = list.filter((m) => m.accessSegment === 'paid_waiting');
  } else if (segment === 'no_access') {
    list = list.filter((m) => !m.hasSlumFilmsAccess);
  } else if (segment === 'has_access') {
    list = list.filter((m) => m.hasSlumFilmsAccess);
  } else if (segment === 'suspended') {
    list = list.filter((m) => m.accessSegment === 'suspended');
  }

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
    const header =
      'ID,Name,Email,Role,Status,SlumFilms Access,Admin Granted,Verified Payment,Total Referrals Made,Verified Paid Referrals,Total Paid NGN,Referral Code,Joined\n';
    const csvRows = list
      .map((m) =>
        [
          m.id,
          `"${(m.full_name || '').replace(/"/g, '""')}"`,
          `"${m.email}"`,
          m.role,
          m.membership_status,
          m.hasSlumFilmsAccess,
          m.manualAccessGranted,
          m.verifiedInitialPayment,
          m.totalReferralsCount,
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

  return NextResponse.json({ ok: true, counts, members: list });
}

const patchSchema = z
  .object({
    userId: z.string().uuid().optional(),
    email: z.string().email().optional(),
    action: z.enum(['suspend', 'reinstate', 'grant', 'revoke_grant']),
    reason: z.string().trim().max(300).optional(),
  })
  .refine((v) => Boolean(v.userId || v.email), {
    message: 'Member userId or email is required',
  });

export async function PATCH(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid request' }, { status: 400 });
  }

  const db = serviceClient();
  const { userId: rawUserId, email: rawEmail, action, reason } = parsed.data;

  let targetId = rawUserId;
  if (!targetId && rawEmail) {
    const { data: found } = await db
      .from('profiles')
      .select('id')
      .eq('email', rawEmail.trim().toLowerCase())
      .maybeSingle();
    if (!found) {
      return NextResponse.json({ error: `No registered member found for ${rawEmail}` }, { status: 404 });
    }
    targetId = found.id;
  }

  if (!targetId) {
    return NextResponse.json({ error: 'Target member not found' }, { status: 404 });
  }

  if (action === 'suspend') {
    await Promise.all([
      db.from('profiles').update({ membership_status: 'SUSPENDED' }).eq('id', targetId),
      db
        .from('member_access')
        .upsert(
          { user_id: targetId, access_status: 'SUSPENDED', suspended_at: new Date().toISOString() },
          { onConflict: 'user_id' }
        ),
      setAdminGrant(db, targetId, auth.profile.id, false, reason),
    ]);
  } else if (action === 'grant') {
    const now = new Date().toISOString();
    await Promise.all([
      db.from('profiles').update({ membership_status: 'ACTIVE' }).eq('id', targetId),
      db
        .from('member_access')
        .upsert(
          {
            user_id: targetId,
            access_status: 'ACTIVE',
            suspended_at: null,
            activated_at: now,
          },
          { onConflict: 'user_id' }
        ),
      setAdminGrant(db, targetId, auth.profile.id, true, reason || 'Granted SlumFilms access by admin'),
    ]);
  } else if (action === 'revoke_grant') {
    await setAdminGrant(db, targetId, auth.profile.id, false, reason);
    await db
      .from('member_access')
      .update({ suspended_at: null, access_status: 'REGISTERED' })
      .eq('user_id', targetId);
    await db.from('profiles').update({ membership_status: 'REGISTERED' }).eq('id', targetId);
    await db.rpc('bb_recompute_member_state', { p_user_id: targetId });
  } else {
    // reinstate
    await db.from('profiles').update({ membership_status: 'REGISTERED' }).eq('id', targetId);
    await db
      .from('member_access')
      .update({ suspended_at: null, access_status: 'REGISTERED' })
      .eq('user_id', targetId);
    await db.rpc('bb_recompute_member_state', { p_user_id: targetId });
  }

  await writeAuditLog(auth.profile.id, `admin.member_${action}`, 'profiles', targetId, {
    reason: reason || null,
  });

  return NextResponse.json({ ok: true, userId: targetId, action });
}
