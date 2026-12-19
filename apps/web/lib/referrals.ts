import type { AuthenticatedProfile } from './auth-membership';
import { writeAuditLog } from './auth-membership';
import { serviceClient } from './server-payments';

export interface ReferralSlotView {
  slotNumber: 1 | 2 | 3;
  status: 'EMPTY' | 'PENDING_PAYMENT' | 'VERIFIED' | 'REJECTED' | 'REFUNDED';
  displayName: string;
  maskedEmail: string | null;
  attributionDate: string | null;
  verifiedAt: string | null;
  fraudFlag: boolean;
}

export interface ReferralDashboardSummary {
  referralCode: string | null;
  referralLink: string | null;
  totalClicks: number;
  registeredCount: number;
  verifiedCount: number;
  requiredCount: number;
  progressPercent: number;
  isActivated: boolean;
  slots: [ReferralSlotView, ReferralSlotView, ReferralSlotView];
}

function maskEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const [local = '', domain] = email.split('@');
  if (!domain) return '***';
  const head = local.slice(0, 2);
  return `${head}${'*'.repeat(Math.max(2, Math.min(5, local.length - 2)))}@${domain}`;
}

export async function attachReferralAttribution(params: {
  referredProfileId: string;
  referralCode?: string | null;
  ipHash?: string | null;
}): Promise<{ attached: boolean; reason?: string }> {
  const code = (params.referralCode || '').trim().toUpperCase();
  if (!code) return { attached: false, reason: 'NO_CODE' };

  const db = serviceClient();

  const { data: existingAttr } = await db
    .from('referrals')
    .select('id, referrer_user_id')
    .eq('referred_user_id', params.referredProfileId)
    .maybeSingle();

  if (existingAttr) {
    return { attached: false, reason: 'ALREADY_ATTRIBUTED' };
  }

  const { data: codeRow } = await db
    .from('referral_codes')
    .select('id, user_id, code')
    .eq('code', code)
    .maybeSingle();

  if (!codeRow) {
    return { attached: false, reason: 'INVALID_CODE' };
  }

  if (codeRow.user_id === params.referredProfileId) {
    await writeAuditLog(params.referredProfileId, 'referral.self_referral_blocked', 'referrals', null, { code });
    return { attached: false, reason: 'SELF_REFERRAL_BLOCKED' };
  }

  // Block direct circular attribution (A referred by B while B was referred by A).
  const { data: reverseRow } = await db
    .from('referrals')
    .select('id')
    .eq('referrer_user_id', params.referredProfileId)
    .eq('referred_user_id', codeRow.user_id)
    .maybeSingle();

  if (reverseRow) {
    await writeAuditLog(params.referredProfileId, 'referral.circular_blocked', 'referrals', null, {
      code,
      referrerUserId: codeRow.user_id,
    });
    return { attached: false, reason: 'CIRCULAR_REFERRAL_BLOCKED' };
  }

  let fraudFlag = false;
  let fraudReason: string | null = null;
  if (params.ipHash) {
    const sinceIso = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { count } = await db
      .from('referral_clicks')
      .select('id', { count: 'exact', head: true })
      .eq('referral_code_id', codeRow.id)
      .eq('ip_hash', params.ipHash)
      .gte('clicked_at', sinceIso);
    if ((count ?? 0) >= 4) {
      fraudFlag = true;
      fraudReason = 'High same-IP click velocity before attribution';
    }
  }

  const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
  const { data: inserted, error } = await db
    .from('referrals')
    .insert({
      referrer_user_id: codeRow.user_id,
      referred_user_id: params.referredProfileId,
      referral_code_id: codeRow.id,
      attribution_expires_at: expiresAt,
      referral_status: 'PENDING_PAYMENT',
      fraud_flag: fraudFlag,
      fraud_reason: fraudReason,
    })
    .select('id')
    .single();

  if (error) {
    return { attached: false, reason: error.message };
  }

  await writeAuditLog(params.referredProfileId, 'referral.attributed', 'referrals', inserted?.id ?? null, {
    code,
    referrerUserId: codeRow.user_id,
    fraudFlag,
  });

  return { attached: true };
}

export async function getReferralSummaryForUser(
  profile: AuthenticatedProfile,
  appUrl: string
): Promise<ReferralDashboardSummary> {
  const db = serviceClient();

  let referralCode = profile.referral_code;
  if (!referralCode) {
    const { data: row } = await db.from('referral_codes').select('code, id').eq('user_id', profile.id).maybeSingle();
    referralCode = row?.code ?? null;
  }

  const [{ data: codeObj }, { data: refRows }] = await Promise.all([
    referralCode
      ? db.from('referral_codes').select('id').eq('code', referralCode).maybeSingle()
      : Promise.resolve({ data: null }),
    db
      .from('referrals')
      .select('id, referred_user_id, referral_status, attribution_date, verified_at, fraud_flag')
      .eq('referrer_user_id', profile.id)
      .order('created_at', { ascending: true }),
  ]);

  let totalClicks = 0;
  if (codeObj?.id) {
    const { count } = await db
      .from('referral_clicks')
      .select('id', { count: 'exact', head: true })
      .eq('referral_code_id', codeObj.id);
    totalClicks = count ?? 0;
  }

  const rows = refRows ?? [];
  const referredIds = rows.map((r) => r.referred_user_id);
  const profileMap = new Map<string, { full_name: string; email: string }>();

  if (referredIds.length > 0) {
    const { data: referredProfiles } = await db
      .from('profiles')
      .select('id, full_name, email')
      .in('id', referredIds);
    for (const rp of referredProfiles ?? []) {
      profileMap.set(rp.id, { full_name: rp.full_name, email: rp.email });
    }
  }

  // Prioritize VERIFIED referrals first when filling the 3 activation slots.
  const prioritized = [...rows].sort((a, b) => {
    const rank = (s: string) => (s === 'VERIFIED' ? 0 : s === 'PENDING_PAYMENT' ? 1 : 2);
    return rank(a.referral_status) - rank(b.referral_status);
  });

  const makeSlot = (index: 0 | 1 | 2): ReferralSlotView => {
    const item = prioritized[index];
    if (!item) {
      return {
        slotNumber: (index + 1) as 1 | 2 | 3,
        status: 'EMPTY',
        displayName: 'Awaiting participant invitation',
        maskedEmail: null,
        attributionDate: null,
        verifiedAt: null,
        fraudFlag: false,
      };
    }
    const rp = profileMap.get(item.referred_user_id);
    return {
      slotNumber: (index + 1) as 1 | 2 | 3,
      status: item.referral_status as ReferralSlotView['status'],
      displayName: rp?.full_name || 'Invited Member',
      maskedEmail: maskEmail(rp?.email),
      attributionDate: item.attribution_date,
      verifiedAt: item.verified_at,
      fraudFlag: Boolean(item.fraud_flag),
    };
  };

  const verifiedCount = rows.filter((r) => r.referral_status === 'VERIFIED' && !r.fraud_flag).length;
  const requiredCount = 3;
  const capped = Math.min(requiredCount, verifiedCount);

  return {
    referralCode,
    referralLink: referralCode ? `${appUrl.replace(/\/$/, '')}/register?ref=${referralCode}` : null,
    totalClicks,
    registeredCount: rows.length,
    verifiedCount,
    requiredCount,
    progressPercent: Math.round((capped / requiredCount) * 100),
    isActivated: profile.membership_status === 'ACTIVE' && profile.member_access.verified_referral_count >= 3,
    slots: [makeSlot(0), makeSlot(1), makeSlot(2)],
  };
}
