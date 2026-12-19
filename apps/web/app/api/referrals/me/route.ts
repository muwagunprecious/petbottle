import { NextResponse } from 'next/server';
import { requireAuthenticatedProfile, resolvePostAuthRedirect } from '@/lib/auth-membership';
import { getReferralSummaryForUser } from '@/lib/referrals';
import { resolveAppUrl } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAuthenticatedProfile(request);
  if (!auth.ok) return auth.response;

  const appUrl = resolveAppUrl(request);
  const summary = await getReferralSummaryForUser(auth.profile, appUrl);

  return NextResponse.json({
    ok: true,
    membershipStatus: auth.profile.membership_status,
    verifiedInitialPayment: auth.profile.member_access.verified_initial_payment,
    redirectTo: resolvePostAuthRedirect(auth.profile),
    summary,
  });
}
