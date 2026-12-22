import { redirect } from 'next/navigation';
import { getAuthenticatedProfile, isMemberEntitled } from '@/lib/auth-membership';
import { verifyAndConfirm } from '@/lib/server-payments';
import { SlumFilmsClient } from '@/components/slumfilms/SlumFilmsClient';

export const dynamic = 'force-dynamic';

function pickParam(val: string | string[] | undefined): string {
  const raw = Array.isArray(val) ? val[0] : val;
  return typeof raw === 'string' ? raw.trim() : '';
}

export default async function SlumFilmsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    type?: string | string[];
    welcome?: string | string[];
    reference?: string | string[];
    trxref?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const reference = pickParam(params.reference) || pickParam(params.trxref);
  if (reference && /^[A-Za-z0-9_\-.=]{6,100}$/.test(reference)) {
    await verifyAndConfirm(reference).catch(() => undefined);
  }

  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect('/login?next=/slumfilms');
  }

  if (!isMemberEntitled(profile)) {
    if (!profile.member_access.verified_initial_payment) {
      redirect('/checkout');
    }
    redirect('/referral');
  }

  const entitled = true;

  const initialQuery = pickParam(params.q);
  const initialType = pickParam(params.type);
  const welcome = pickParam(params.welcome) === '1';

  return (
    <SlumFilmsClient
      profile={
        profile
          ? {
              id: profile.id,
              fullName: profile.full_name,
              email: profile.email,
              role: profile.role,
            }
          : null
      }
      initialIsEntitled={entitled}
      verifiedReferrals={profile?.member_access.verified_referral_count ?? 0}
      initialType={initialType}
      initialQuery={initialQuery}
      welcome={welcome}
    />
  );
}
