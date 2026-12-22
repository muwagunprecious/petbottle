import { NextResponse } from 'next/server';
import { getAdminGrantMap } from '@/lib/admin-grants';
import { requireAdminProfile } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();

  const [
    { data: profiles },
    { data: accessRows },
    { data: verifiedPayments },
    { data: referrals },
    { count: totalMedia },
    { count: publishedMedia },
    { count: activeTasks },
    { count: pendingSubmissions },
    { data: artworkOrders },
    { data: recentAudits },
    grantMap,
  ] = await Promise.all([
    db.from('profiles').select('id, role, membership_status'),
    db.from('member_access').select('user_id, access_status, verified_initial_payment, verified_referral_count'),
    db.from('membership_payments').select('amount').eq('payment_status', 'verified'),
    db.from('referrals').select('referrer_user_id, referral_status, fraud_flag'),
    db.from('media_content').select('id', { count: 'exact', head: true }),
    db.from('media_content').select('id', { count: 'exact', head: true }).eq('published', true),
    db.from('tasks').select('id', { count: 'exact', head: true }).eq('task_status', 'ACTIVE'),
    db
      .from('task_submissions')
      .select('id', { count: 'exact', head: true })
      .in('submission_status', ['SUBMITTED', 'UNDER_REVIEW']),
    db.from('artwork_orders').select('price_kobo, status'),
    db
      .from('audit_logs')
      .select('id, action, entity_type, entity_id, metadata, created_at')
      .order('created_at', { ascending: false })
      .limit(15),
    getAdminGrantMap(db),
  ]);

  const accessMap = new Map((accessRows ?? []).map((a) => [a.user_id, a]));
  const refList = referrals ?? [];
  const verifiedReferralsList = refList.filter(
    (r) => r.referral_status === 'VERIFIED' && !r.fraud_flag
  );
  const distinctReferrers = new Set(refList.map((r) => r.referrer_user_id));

  let paidMembers = 0;
  let awaitingReferrals = 0;
  let paidAndCompleted = 0;
  let activeMembers = 0;
  let noAccessYet = 0;

  for (const p of profiles ?? []) {
    const acc = accessMap.get(p.id);
    const hasPaid = Boolean(acc?.verified_initial_payment);
    const refCount = acc?.verified_referral_count ?? 0;
    const isSuspended = p.membership_status === 'SUSPENDED' || acc?.access_status === 'SUSPENDED';
    const isGranted = Boolean(grantMap[p.id]);
    const hasAccess =
      p.role === 'admin' ||
      (!isSuspended &&
        (isGranted ||
          (p.membership_status === 'ACTIVE' && acc?.access_status === 'ACTIVE' && hasPaid && refCount >= 3)));

    if (hasPaid) paidMembers += 1;
    if (hasPaid && refCount >= 3 && !isSuspended) paidAndCompleted += 1;
    if (!isSuspended && hasPaid && refCount < 3 && !isGranted) awaitingReferrals += 1;
    if (hasAccess) activeMembers += 1;
    else noAccessYet += 1;
  }

  const paymentsList = verifiedPayments ?? [];
  const totalVerifiedKobo = paymentsList.reduce((acc, row) => acc + Number(row.amount || 0), 0);
  const convRate =
    refList.length > 0 ? Math.round((verifiedReferralsList.length / refList.length) * 100) : 0;

  const orders = artworkOrders ?? [];
  const paidOrders = orders.filter((o) =>
    o.status === 'confirmed' || o.status === 'shipped' || o.status === 'delivered'
  );
  const artworkRevenueNgn = Math.round(
    paidOrders.reduce((acc, o) => acc + Number(o.price_kobo || 0), 0) / 100
  );

  return NextResponse.json({
    ok: true,
    stats: {
      totalUsers: (profiles ?? []).length,
      paidMembers,
      awaitingReferrals,
      paidAndCompleted,
      activeMembers,
      noAccessYet,
      referrersCount: distinctReferrers.size,
      referralConversionRate: convRate,
      totalReferrals: refList.length,
      verifiedReferrals: verifiedReferralsList.length,
      totalQualifyingPayments: paymentsList.length,
      totalVerifiedFundsNgn: Math.round(totalVerifiedKobo / 100),
      totalMedia: totalMedia ?? 0,
      publishedMedia: publishedMedia ?? 0,
      activeTasks: activeTasks ?? 0,
      pendingSubmissions: pendingSubmissions ?? 0,
      artworkOrdersTotal: orders.length,
      artworkOrdersPaid: paidOrders.length,
      artworkRevenueNgn,
    },
    recentAudits: recentAudits ?? [],
  });
}
