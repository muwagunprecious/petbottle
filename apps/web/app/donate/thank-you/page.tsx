import Link from 'next/link';
import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { serviceClient, verifyAndConfirm } from '@/lib/server-payments';

export const dynamic = 'force-dynamic';

function pickParam(val: string | string[] | undefined): string {
  const raw = Array.isArray(val) ? val[0] : val;
  return typeof raw === 'string' ? raw.trim() : '';
}

export default async function DonationThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{
    donation?: string | string[];
    reference?: string | string[];
    trxref?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const donationId = pickParam(params.donation);
  const reference = pickParam(params.reference) || pickParam(params.trxref);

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
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/register" primaryLabel="Join movement" />

      <main className="container py-14 md:py-20">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white">
          <div className="aspect-[16/7] w-full bg-[#111111]">
            <img
              src="/slumart-ui/pet-school-unveiling.jpg"
              alt="Slum Art Foundation school community"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="p-7 md:p-10">
            <div className="rounded-[8px] bg-[#F5A000] p-6 text-[#111111]">
              <p className="text-xs font-bold uppercase tracking-wider">
                {confirmed ? 'Donation confirmed' : 'Donation received'}
              </p>
              <h1 className="mt-1.5 text-[31px] leading-[37px] font-bold">
                {confirmed ? 'Thank you for giving.' : 'Confirming your donation…'}
              </h1>
              <p className="mt-2 text-sm leading-6">
                {confirmed && donation
                  ? `Thank you, ${donation.full_name}! Your ₦${(donation.amount_kobo / 100).toLocaleString('en-NG')} gift is verified for Slum Art PET-bottle schools.`
                  : 'Waiting for confirmation from Paystack. Refresh in a few seconds if you just finished paying.'}
              </p>
            </div>

            {donation && (
              <dl className="mt-6 rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-5 text-sm">
                <div className="flex justify-between border-b border-[#e5e7eb] pb-3">
                  <dt className="text-[#525252]">Donor</dt>
                  <dd className="font-medium text-[#111111]">{donation.full_name}</dd>
                </div>
                <div className="flex justify-between border-b border-[#e5e7eb] py-3">
                  <dt className="text-[#525252]">Amount</dt>
                  <dd className="font-bold text-[#111111]">
                    ₦{(donation.amount_kobo / 100).toLocaleString('en-NG')}
                  </dd>
                </div>
                <div className="flex justify-between pt-3">
                  <dt className="text-[#525252]">Reference</dt>
                  <dd className="font-mono text-xs text-[#525252]">
                    {donation.payment_reference || reference || 'Pending'}
                  </dd>
                </div>
              </dl>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/donate"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#111111] px-6 text-sm font-medium text-white hover:bg-[#262626]"
              >
                Make another donation
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[#111111] px-6 text-sm text-[#111111] hover:bg-[#111111] hover:text-white"
              >
                Back home
              </Link>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
