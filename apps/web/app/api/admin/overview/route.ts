import { NextResponse } from 'next/server';
import { requireAdminProfile } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();

  const [
    { count: totalUsers },
    { count: paidMembers },
    { count: awaitingReferrals },
    { count: activeMembers },
    { data: verifiedPayments },
    { count: totalReferrals },
    { count: verifiedReferrals },
    { count: totalMedia },
    { count: publishedMedia },
    { count: activeTasks },
    { count: pendingSubmissions },
    { data: recentAudits },
  ] = await Promise.all([
    db.from('profiles').select('id', { count: 'exact', head: true }),
    db
      .from('member_access')
      .select('id', { count: 'exact', head: true })
      .eq('verified_initial_payment', true),
    db
      .from('member_access')
      .select('id', { count: 'exact', head: true })
      .in('access_status', ['PAID_PENDING_REFERRALS', 'REFERRALS_IN_PROGRESS']),
    db.from('member_access').select('id', { count: 'exact', head: true }).eq('access_status', 'ACTIVE'),
    db.from('membership_payments').select('amount').eq('payment_status', 'verified'),
    db.from('referrals').select('id', { count: 'exact', head: true }),
    db
      .from('referrals')
      .select('id', { count: 'exact', head: true })
      .eq('referral_status', 'VERIFIED')
      .eq('fraud_flag', false),
    db.from('media_content').select('id', { count: 'exact', head: true }),
    db.from('media_content').select('id', { count: 'exact', head: true }).eq('published', true),
    db.from('tasks').select('id', { count: 'exact', head: true }).eq('task_status', 'ACTIVE'),
    db
      .from('task_submissions')
      .select('id', { count: 'exact', head: true })
      .in('submission_status', ['SUBMITTED', 'UNDER_REVIEW']),
    db
      .from('audit_logs')
      .select('id, action, entity_type, entity_id, metadata, created_at')
      .order('created_at', { ascending: false })
      .limit(15),
  ]);

  const paymentsList = verifiedPayments ?? [];
  const totalVerifiedKobo = paymentsList.reduce((acc, row) => acc + Number(row.amount || 0), 0);
  const convRate =
    (totalReferrals ?? 0) > 0
      ? Math.round(((verifiedReferrals ?? 0) / (totalReferrals ?? 1)) * 100)
      : 0;

  return NextResponse.json({
    ok: true,
    stats: {
      totalUsers: totalUsers ?? 0,
      paidMembers: paidMembers ?? 0,
      awaitingReferrals: awaitingReferrals ?? 0,
      activeMembers: activeMembers ?? 0,
      referralConversionRate: convRate,
      totalReferrals: totalReferrals ?? 0,
      verifiedReferrals: verifiedReferrals ?? 0,
      totalQualifyingPayments: paymentsList.length,
      totalVerifiedFundsNgn: Math.round(totalVerifiedKobo / 100),
      totalMedia: totalMedia ?? 0,
      publishedMedia: publishedMedia ?? 0,
      activeTasks: activeTasks ?? 0,
      pendingSubmissions: pendingSubmissions ?? 0,
    },
    recentAudits: recentAudits ?? [],
  });
}
