import { NextResponse } from 'next/server';
import {
  getAuthenticatedProfile,
  requireAuthenticatedProfile,
  resolvePostAuthRedirect,
} from '@/lib/auth-membership';
import { getReferralSummaryForUser } from '@/lib/referrals';
import { resolveAppUrl, verifyAndConfirm } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAuthenticatedProfile(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const ref = url.searchParams.get('reference') || url.searchParams.get('trxref');
  let verificationResult: { ok: boolean; reason?: string; alreadyConfirmed?: boolean } | null = null;

  if (ref) {
    const confirmed = await verifyAndConfirm(ref);
    verificationResult = confirmed.ok
      ? { ok: true, alreadyConfirmed: confirmed.alreadyConfirmed }
      : { ok: false, reason: confirmed.reason };
  }

  const latestProfile = (await getAuthenticatedProfile(request)) || auth.profile;
  const appUrl = resolveAppUrl(request);
  const referralSummary = await getReferralSummaryForUser(latestProfile, appUrl);

  return NextResponse.json({
    ok: true,
    verificationResult,
    profile: {
      id: latestProfile.id,
      fullName: latestProfile.full_name,
      email: latestProfile.email,
      role: latestProfile.role,
      membershipStatus: latestProfile.membership_status,
      memberAccess: latestProfile.member_access,
    },
    referralSummary,
    redirectTo: resolvePostAuthRedirect(latestProfile),
  });
}
