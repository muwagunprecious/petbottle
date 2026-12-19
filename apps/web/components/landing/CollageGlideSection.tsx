'use client';

import { useState, type FormEvent } from 'react';
import { GALLERY_ARTWORKS, type ArtworkItem } from '@/components/slumart/artworks';

const STATES = [
  'Lagos', 'Abuja (FCT)', 'Ogun', 'Oyo', 'Rivers', 'Enugu', 'Anambra', 'Delta',
  'Edo', 'Kaduna', 'Kano', 'Kwara', 'Ondo', 'Osun', 'Akwa Ibom', 'Cross River',
  'Abia', 'Imo', 'Plateau', 'Benue', 'Other / International',
];

export function CollageGlideSection() {
  const [paused, setPaused] = useState(false);
  const [selectedArt, setSelectedArt] = useState<ArtworkItem | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [houseAddress, setHouseAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Lagos');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Duplicate list once so the horizontal track glides seamlessly without gaps.
  const glidingItems = [...GALLERY_ARTWORKS, ...GALLERY_ARTWORKS];

  function openPurchase(art: ArtworkItem) {
    setSelectedArt(art);
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedArt || submitting) return;
    setError('');

    if (buyerName.trim().length < 2) return setError('Enter your full name.');
    if (!buyerEmail.trim()) return setError('Enter your email address.');
    if (buyerPhone.trim().length < 7) return setError('Enter a valid phone number.');
    if (houseAddress.trim().length < 5) return setError('Enter your house delivery address.');
    if (city.trim().length < 2) return setError('Enter your city.');

    setSubmitting(true);
    try {
      const res = await fetch('/api/artwork-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artworkId: selectedArt.id,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          buyerPhone: buyerPhone.trim(),
          houseAddress: houseAddress.trim(),
          city: city.trim(),
          state: stateName,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.authorizationUrl) {
        throw new Error(data?.error || 'Could not start Paystack payment.');
      }
      window.location.assign(data.authorizationUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start portrait purchase.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <section
        id="collages"
        className="overflow-hidden border-t border-[#E2E8F0] bg-[#F8FAFC] py-16 lg:py-24 px-4 text-[#111111]"
      >
        <div className="container mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="inline-flex items-center rounded-full bg-white border border-[#E2E8F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
              Collector collage portraits
            </span>
            <h2 className="mt-3 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
              Own an original Slum Art portrait.
            </h2>
            <p className="mt-2 text-base leading-[1.6] text-[#475569]">
              Every portrait purchased funds Food Clinic meals, art kits, and safe classrooms.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-5 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
          >
            {paused ? '▶ Resume glide' : '⏸ Pause glide'}
          </button>
        </div>

        {/* Continuous Gliding Collage Gallery */}
        <div
          className="relative w-full overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            className="collage-glide-track flex w-max gap-5 px-5"
            style={{ animationPlayState: paused ? 'paused' : 'running' }}
          >
            {glidingItems.map((art, idx) => (
              <div
                key={`${art.id}-${idx}`}
                className="group w-[260px] sm:w-[290px] shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#F5A000]"
              >
                <button
                  type="button"
                  onClick={() => openPurchase(art)}
                  className="block w-full text-left"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#111111]">
                    <img
                      src={art.image}
                      alt={art.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#111111]">{art.title}</h3>
                      <p className="mt-0.5 text-xs text-[#475569]">{art.dimensions}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#111111] px-3 py-1 text-xs font-semibold text-[#F5A000]">
                      ₦{art.priceNaira.toLocaleString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPurchase(art)}
                    className="mt-4 inline-flex w-full min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Buy Portrait
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portrait Delivery & Paystack Purchase Modal */}
      {selectedArt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portrait-buy-title"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4"
        >
          <div className="my-8 w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-[#111111]">
            <div className="grid sm:grid-cols-12">
              <div className="bg-[#111111] text-white sm:col-span-5">
                <img
                  src={selectedArt.image}
                  alt={selectedArt.title}
                  className="aspect-[4/5] w-full object-cover"
                />
                <div className="p-5">
                  <p className="text-xs font-semibold text-[#F5A000]">{selectedArt.medium}</p>
                  <h3 id="portrait-buy-title" className="mt-1 text-xl font-bold text-white">
                    {selectedArt.title}
                  </h3>
                  <p className="mt-1 text-xs text-white/75">{selectedArt.dimensions}</p>
                  <p className="mt-3 text-2xl font-bold text-[#F5A000]">
                    ₦{selectedArt.priceNaira.toLocaleString()}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 sm:col-span-7 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-lg font-bold text-[#111111]">Delivery Details</h4>
                    <p className="text-xs text-[#475569]">
                      We deliver framed portraits to your door with an official receipt.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedArt(null)}
                    aria-label="Close portrait purchase modal"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] text-sm hover:border-[#111111]"
                  >
                    ✕
                  </button>
                </div>

                {error && (
                  <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#111111]">Full Name</label>
                  <input
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Adaobi Okafor"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm focus:border-[#F5A000] focus:outline-none focus:ring-2 focus:ring-[#F5A000]/25"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">Email</label>
                    <input
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm focus:border-[#F5A000] focus:outline-none focus:ring-2 focus:ring-[#F5A000]/25"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm focus:border-[#F5A000] focus:outline-none focus:ring-2 focus:ring-[#F5A000]/25"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    House Delivery Address
                  </label>
                  <input
                    required
                    value={houseAddress}
                    onChange={(e) => setHouseAddress(e.target.value)}
                    placeholder="Street number & house address"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm focus:border-[#F5A000] focus:outline-none focus:ring-2 focus:ring-[#F5A000]/25"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">City</label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Lagos"
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm focus:border-[#F5A000] focus:outline-none focus:ring-2 focus:ring-[#F5A000]/25"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">State</label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm focus:border-[#F5A000] focus:outline-none focus:ring-2 focus:ring-[#F5A000]/25"
                    >
                      {STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 inline-flex w-full min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
                >
                  {submitting
                    ? 'Connecting to Paystack...'
                    : `Pay ₦${selectedArt.priceNaira.toLocaleString()} & Get Receipt →`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
