import { redirect } from 'next/navigation';
import { getAuthenticatedProfile } from '@/lib/auth-membership';
import { getReferralSummaryForUser } from '@/lib/referrals';
import { resolveAppUrl, serviceClient, verifyAndConfirm } from '@/lib/server-payments';
import { MemberReferralClient } from './MemberReferralClient';
import { ReferralClient, type ReferralStatus } from './ReferralClient';

export const dynamic = 'force-dynamic';

export default async function ReferralPage({
  searchParams,
}: {
  searchParams: Promise<{ registration?: string; reference?: string; trxref?: string; verify?: string }>;
}) {
  const params = await searchParams;
  const registrationId = typeof params.registration === 'string' ? params.registration.trim() : '';
  const reference = (params.reference || params.trxref || '').trim();

  // Preserve waitlist compatibility when ?registration=UUID is explicitly present.
  if (registrationId) {
    let initialStatus: ReferralStatus | null = null;
    if (reference && /^[A-Za-z0-9_\-.=]{6,100}$/.test(reference)) {
      await verifyAndConfirm(reference).catch(() => undefined);
    }
    const { data } = await serviceClient().rpc('get_referral_status', { p_registration_id: registrationId });
    if (data) initialStatus = data as ReferralStatus;
    const origin = resolveAppUrl();
    return <ReferralClient registrationId={registrationId} initialStatus={initialStatus} origin={origin} />;
  }

  let profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect('/login?next=/referral');
  }

  let verificationNotice: string | null = null;
  if (reference && /^[A-Za-z0-9_\-.=]{6,100}$/.test(reference)) {
    const confirmed = await verifyAndConfirm(reference).catch(() => null);
    if (confirmed?.ok) {
      verificationNotice = 'Payment verified! Your unique referral link is ready below.';
      const refreshed = await getAuthenticatedProfile();
      if (refreshed) profile = refreshed;
    } else if (confirmed && !confirmed.ok) {
      verificationNotice = `Verification update: ${confirmed.reason}`;
    }
  }

  if (!profile.member_access.verified_initial_payment && profile.role !== 'admin') {
    redirect('/checkout');
  }

  const origin = resolveAppUrl();
  const summary = await getReferralSummaryForUser(profile, origin);

  return (
    <MemberReferralClient
      profile={{
        id: profile.id,
        fullName: profile.full_name,
        email: profile.email,
        membershipStatus: profile.membership_status,
        role: profile.role,
      }}
      initialSummary={summary}
      verificationNotice={verificationNotice}
    />
  );
}
