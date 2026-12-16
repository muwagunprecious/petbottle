import Image from 'next/image';
import Link from 'next/link';
import { serviceClient, verifyAndConfirm } from '@/lib/server-payments';
import { SlumArtLogo } from '@/components/slumart/SlumArtLogo';
import { PrintReceiptButton } from './PrintReceiptButton';

export const dynamic = 'force-dynamic';

export default async function ArtworkReceiptPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const orderId = typeof params.order === 'string' ? params.order.trim() : '';
  const reference = (params.reference || params.trxref || '').trim();

  if (reference && /^[A-Za-z0-9_\-.=]{6,100}$/.test(reference)) {
    await verifyAndConfirm(reference).catch(() => undefined);
  }

  let order: {
    id: string;
    artwork_title: string;
    artwork_image: string;
    price_kobo: number;
    buyer_name: string;
    buyer_email: string;
    buyer_phone: string;
    house_address: string;
    city: string;
    state: string;
    payment_reference: string | null;
    status: string;
    paid_at: string | null;
    created_at: string;
  } | null = null;

  if (orderId) {
    const { data } = await serviceClient()
      .from('artwork_orders')
      .select('id, artwork_title, artwork_image, price_kobo, buyer_name, buyer_email, buyer_phone, house_address, city, state, payment_reference, status, paid_at, created_at')
      .eq('id', orderId)
      .single();
    if (data) order = data;
  }

  const confirmed = order && ['confirmed', 'shipped', 'delivered'].includes(order.status);

  return (
    <main className="min-h-screen bg-[#F4F2EC] px-4 py-10 text-[#111216] sm:px-6 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between print:mb-4">
          <Link href="/" className="hover:opacity-85">
            <SlumArtLogo dark={false} size="sm" />
          </Link>
          <span className="rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-zinc-600">
            Official Receipt
          </span>
        </div>

        {!order ? (
          <div className="rounded-2xl border border-zinc-300 bg-white p-8 text-center">
            <h1 className="text-2xl font-extrabold">Order not found</h1>
            <p className="mt-2 text-sm text-zinc-600">We could not locate this artwork order.</p>
            <Link href="/#collage" className="mt-6 inline-block rounded-xl bg-[#111216] px-6 py-3 text-sm font-bold text-white">
              Back to Gallery Wall
            </Link>
          </div>
        ) : (
          <article className="overflow-hidden rounded-2xl border-2 border-[#111216] bg-white shadow-xl print:shadow-none">
            {/* Banner */}
            <div className={`px-6 py-6 sm:px-8 ${confirmed ? 'bg-[#F59E0B] text-[#111216]' : 'bg-[#111216] text-white'}`}>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em]">
                {confirmed ? 'Payment Verified · Slum Art Foundation' : 'Confirming Payment'}
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                {confirmed ? 'PORTRAIT RECEIPT' : 'WAITING FOR CONFIRMATION…'}
              </h1>
              <p className="mt-2 text-sm font-medium opacity-90">
                {confirmed
                  ? 'Thank you for acquiring an original Slum Art portrait. Your framed artwork will be prepared for delivery to your house address below.'
                  : 'Refresh this page in a few seconds if you have just completed payment on Paystack.'}
              </p>
            </div>

            <div className="p-6 sm:p-8">
              {/* Portrait preview + amount */}
              <div className="flex flex-col gap-5 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center">
                <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-lg border-4 border-[#1F2128] bg-zinc-100">
                  <Image src={order.artwork_image} alt={order.artwork_title} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Original Framed Portrait</p>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#111216]">{order.artwork_title}</h2>
                  <p className="mt-1 text-xs text-zinc-500">100% proceeds support Slum Art PET-Bottle Schools</p>
                  <p className="mt-3 text-2xl font-black text-[#111216]">
                    ₦{(order.price_kobo / 100).toLocaleString('en-NG')}
                  </p>
                </div>
              </div>

              {/* Receipt metadata */}
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                  <dt className="text-zinc-500">Receipt / Order ID</dt>
                  <dd className="font-mono text-xs font-bold">{order.id.slice(0, 8).toUpperCase()}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2 border-b border-zinc-100 pb-3 sm:gap-4">
                  <dt className="text-zinc-500">Payment Reference</dt>
                  <dd className="break-all font-mono text-xs font-bold">{order.payment_reference || reference || 'Pending'}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                  <dt className="text-zinc-500">Status</dt>
                  <dd className="font-bold uppercase text-emerald-700">{order.status}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                  <dt className="text-zinc-500">Date</dt>
                  <dd className="font-semibold">
                    {new Date(order.paid_at || order.created_at).toLocaleString('en-NG', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                  <dt className="text-zinc-500">Collector Name</dt>
                  <dd className="font-bold">{order.buyer_name}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
                  <dt className="text-zinc-500">Email &amp; Phone</dt>
                  <dd className="text-right font-medium">
                    {order.buyer_email}<br />
                    <span className="text-xs text-zinc-500">{order.buyer_phone}</span>
                  </dd>
                </div>
                <div className="rounded-xl bg-[#FAF9F6] p-4">
                  <dt className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">House Delivery Address</dt>
                  <dd className="mt-1.5 font-semibold leading-6 text-[#111216]">
                    {order.house_address}<br />
                    {order.city}, {order.state}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
                <PrintReceiptButton />
                <Link
                  href="/#collage"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 text-sm font-bold text-[#111216] hover:bg-zinc-50"
                >
                  Back to Gallery Wall
                </Link>
              </div>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
