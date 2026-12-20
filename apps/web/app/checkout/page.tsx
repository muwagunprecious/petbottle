import { redirect } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { getAuthenticatedProfile, isMemberEntitled } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';
import { CheckoutClient, type BillingPlan, type CheckoutPrefill } from './CheckoutClient';
import { MemberCheckoutClient } from './MemberCheckoutClient';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ registration?: string; plan?: string; amount?: string }>;
}) {
  const params = await searchParams;
  const regId = typeof params.registration === 'string' ? params.registration.trim() : '';
  const initialPlan: BillingPlan = params.plan === 'yearly' ? 'yearly' : 'monthly';

  // Preserve waitlist checkout compatibility when ?registration=UUID is explicitly present.
  if (regId && /^[0-9a-f-]{36}$/i.test(regId)) {
    const queryAmount = Number(params.amount);
    let initialMonthlyAmount = Number.isFinite(queryAmount) && queryAmount >= 1000 ? Math.round(queryAmount) : 1000;
    let prefill: CheckoutPrefill | undefined;
    try {
      const { data } = await serviceClient()
        .from('campaign_registrations')
        .select('id, full_name, email, monthly_amount_kobo, status')
        .eq('id', regId)
        .single();
      if (data) {
        prefill = {
          registrationId: data.id,
          fullName: data.full_name,
          email: data.email,
          alreadyPaid: data.status === 'confirmed',
        };
        if (!(Number.isFinite(queryAmount) && queryAmount >= 1000) && data.monthly_amount_kobo) {
          initialMonthlyAmount = Math.max(1000, Math.round(Number(data.monthly_amount_kobo) / 100));
        }
      }
    } catch {
      // fall through cleanly
    }

    return (
      <>
        <SiteHeader />
        <main className="container py-8 sm:py-16">
          <CheckoutClient
            initialPlan={initialPlan}
            initialMonthlyAmount={initialMonthlyAmount}
            prefill={prefill}
          />
        </main>
      </>
    );
  }

  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect('/login?next=/checkout');
  }
  if (isMemberEntitled(profile)) {
    redirect('/slumfilms');
  }
  if (profile.member_access.verified_initial_payment) {
    redirect('/referral');
  }

  return (
    <MemberCheckoutClient
      profile={{
        id: profile.id,
        fullName: profile.full_name,
        email: profile.email,
      }}
      initialPlan={initialPlan}
    />
  );
}
