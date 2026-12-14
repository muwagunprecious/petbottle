import Link from 'next/link';
import { serviceClient, verifyAndConfirm } from '@/lib/server-payments';

export const dynamic = 'force-dynamic';

export default async function DonationThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ donation?: string; reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const donationId = typeof params.donation === 'string' ? params.donation.trim() : '';
  const reference = (params.reference || params.trxref || '').trim();

  if (reference && /^[A-Za-z0-9_\-.=]{6,100}$/.test(reference)) {
    await verifyAndConfirm(reference).catch(() => undefined);
  }

  let donation: {
    id: string;
    full_name: string;
    amount_kobo: number;
    status: string;
    payment_reference: string | null;
  } | null = null;

  if (donationId) {
    const { data } = await serviceClient()
      .from('donations')
      .select('id, full_name, amount_kobo, status, payment_reference')
      .eq('id', donationId)
      .single();
    if (data) donation = data;
  }

  const confirmed = donation?.status === 'confirmed';

  return (
    <main className="mx-auto max-w-2xl p-6 md:p-12">
      <Link href="/" className="display text-xl">THE BOTTLE &amp; THE BOOK</Link>

      <div className="mt-8 border-2 border-ink bg-amber p-6 md:p-8">
        <p className="eyebrow text-ink">{confirmed ? 'Donation confirmed' : 'Donation received'}</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">
          {confirmed ? 'THANK YOU FOR GIVING.' : 'CONFIRMING YOUR DONATION…'}
        </h1>
        <p className="mt-3 text-sm leading-6 text-ink">
          {confirmed && donation
            ? `Thank you, ${donation.full_name}! Your donation of ₦${(donation.amount_kobo / 100).toLocaleString('en-NG')} has been verified and recorded to support PET-bottle schools across Nigeria.`
            : 'We are waiting for final confirmation from Paystack. Refresh in a few seconds if you have just completed payment.'}
        </p>
      </div>

      {donation && (
        <dl className="mt-6 border-2 border-ink bg-white p-6 text-sm">
          <div className="flex justify-between border-b border-black/10 pb-3">
            <dt className="text-muted">Donor</dt>
            <dd className="font-bold">{donation.full_name}</dd>
          </div>
          <div className="flex justify-between border-b border-black/10 py-3">
            <dt className="text-muted">Amount</dt>
            <dd className="font-black">₦{(donation.amount_kobo / 100).toLocaleString('en-NG')}</dd>
          </div>
          <div className="flex justify-between pt-3">
            <dt className="text-muted">Reference</dt>
            <dd className="font-mono text-xs">{donation.payment_reference || reference || 'Pending'}</dd>
          </div>
        </dl>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/donate" className="btn btn-dark">Make another donation</Link>
        <Link href="/" className="btn bg-white">Back to homepage</Link>
      </div>
    </main>
  );
}
