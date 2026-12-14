import { serviceClient, verifyAndConfirm } from '@/lib/server-payments';
import { ReferralClient, type ReferralStatus } from './ReferralClient';

export const dynamic = 'force-dynamic';

export default async function ReferralPage({
  searchParams,
}: {
  searchParams: Promise<{ registration?: string; reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const registrationId = typeof params.registration === 'string' ? params.registration.trim() : '';
  const reference = (params.reference || params.trxref || '').trim();

  let initialStatus: ReferralStatus | null = null;
  if (registrationId) {
    // Verify with Paystack right on the server before rendering so the user sees their link on first paint.
    if (reference && /^[A-Za-z0-9_\-.=]{6,100}$/.test(reference)) {
      await verifyAndConfirm(reference).catch(() => undefined);
    }
    const { data } = await serviceClient().rpc('get_referral_status', { p_registration_id: registrationId });
    if (data) initialStatus = data as ReferralStatus;
  }

  const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001';
  return <ReferralClient registrationId={registrationId} initialStatus={initialStatus} origin={origin} />;
}
