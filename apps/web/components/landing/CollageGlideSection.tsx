'use client';

import { useState, type FormEvent } from 'react';
import { GALLERY_ARTWORKS, type ArtworkItem } from '@/components/slumart/artworks';
import { cnnReporters, type CnnReporter } from '@/components/slumart/cnnReporters';

const STATES = [
  'Lagos', 'Abuja (FCT)', 'Ogun', 'Oyo', 'Rivers', 'Enugu', 'Anambra', 'Delta',
  'Edo', 'Kaduna', 'Kano', 'Kwara', 'Ondo', 'Osun', 'Akwa Ibom', 'Cross River',
  'Abia', 'Imo', 'Plateau', 'Benue', 'Other / International',
];

export function CollageGlideSection() {
  const [paused, setPaused] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<CnnReporter | null>(null);
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [selectedEdition, setSelectedEdition] = useState<ArtworkItem>(GALLERY_ARTWORKS[0]!);
  const [inspiredBy, setInspiredBy] = useState<string | null>(null);

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [houseAddress, setHouseAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Lagos');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Duplicate CNN portraits once so the horizontal track glides seamlessly without gaps.
  const glidingReporters = [...cnnReporters, ...cnnReporters];

  function openLetter(reporter: CnnReporter) {
    setSelectedLetter(reporter);
  }

  function openPurchase(reporter?: CnnReporter | null) {
    setSelectedLetter(null);
    setInspiredBy(reporter ? reporter.name : null);
    setError('');
    setPurchaseOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedEdition || submitting) return;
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
          artworkId: selectedEdition.id,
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
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-white border border-[#E2E8F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
              CNN #MyFreedomDay Collage Collection
            </span>
            <h2 className="mt-3 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
              Buy a Collage Portrait and Send a Kid to School
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-5 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
          >
            {paused ? '▶ Resume glide' : '⏸ Pause glide'}
          </button>
        </div>

        {/* Continuous Gliding CNN Reporter Collage Gallery */}
        <div
          className="relative w-full overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            className="collage-glide-track flex w-max gap-5 px-5"
            style={{ animationPlayState: paused ? 'paused' : 'running' }}
          >
            {glidingReporters.map((reporter, idx) => (
              <div
                key={`${reporter.id}-${idx}`}
                className="group w-[260px] sm:w-[290px] shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-colors hover:border-[#F5A000]"
              >
                <button
                  type="button"
                  onClick={() => openLetter(reporter)}
                  aria-label={`Read CNN letter for ${reporter.name}`}
                  className="relative block w-full text-left"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#111111]">
                    <img
                      src={reporter.portraitImage}
                      alt={`${reporter.name} — CNN Reporter Collage Portrait`}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <span className="absolute bottom-3 left-3 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-white">
                    Click to read CNN letter
                  </span>
                </button>

                <div className="p-5">
                  <div>
                    <h3 className="text-base font-bold text-[#111111]">{reporter.name}</h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#475569]">{reporter.role}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPurchase(reporter)}
                    className="mt-4 inline-flex w-full min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Get Your Own Portrait
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CNN International Video Feature */}
        <div className="container mt-14">
          <div className="grid items-center gap-8 rounded-2xl border border-[#E2E8F0] bg-[#111111] p-6 sm:p-10 text-white lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">
                CNN International · #MyFreedomDay
              </span>
              <h3 className="mt-3 text-[1.5rem] sm:text-[1.875rem] leading-[1.2] tracking-[-0.015em] font-bold text-white">
                Nigerian children honor CNN with handcrafted portraits
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-[1.6] text-white/75">
                Watch CNN cover how Slum Art Foundation youth created recycled paper mosaic
                portraits of CNN anchors and reporters to build safe PET-bottle classrooms.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openPurchase(null)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Get Your Own Portrait
                </button>
                <a
                  href="https://edition.cnn.com/2026/04/14/world/video/mfd-lagos-art"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition hover:border-[#F5A000] hover:text-[#F5A000]"
                >
                  Watch on CNN.com →
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster="/slumart-ui/foundation/lagos-freedom-collage.jpg"
                  className="aspect-video w-full"
                >
                  <source
                    src="/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4"
                    type="video/mp4"
                  />
                  <source
                    src="https://clips-mp4-aka.warnermediacdn.com/cnn/clips/2026-04/2227833-3478c2c60e024eebbd46c000d096f04d/mp4/mfd-lagos-art-2227833-1920x1080_8000k.mp4"
                    type="video/mp4"
                  />
                </video>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Letter Modal shown when clicking a CNN reporter portrait image */}
      {selectedLetter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cnn-letter-title"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedLetter(null);
          }}
        >
          <div className="my-8 max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 text-[#111111] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
                  <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
                  CNN #MyFreedomDay · Letter
                </span>
                <h3 id="cnn-letter-title" className="mt-2 text-2xl font-bold text-[#111111]">
                  {selectedLetter.name}
                </h3>
                <p className="text-sm text-[#475569]">{selectedLetter.role}</p>
              </div>
              <button
                type="button"
                aria-label="Close letter modal"
                onClick={() => setSelectedLetter(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] text-sm hover:border-[#111111]"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-[210px_1fr]">
              <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#111111]">
                <img
                  src={selectedLetter.portraitImage}
                  alt={selectedLetter.name}
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    Dear {selectedLetter.name},
                  </p>
                  <p className="mt-3 text-sm leading-7 text-[#475569]">{selectedLetter.quote}</p>
                  <p className="mt-5 text-xs font-semibold text-[#111111]">
                    With gratitude,
                    <br />
                    Slum Art PET Bottle School · {selectedLetter.location}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openPurchase(selectedLetter)}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Get Your Own Portrait →
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedLetter(null)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-sm font-semibold text-[#111111] hover:border-[#111111]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Portrait Purchase & House Delivery Modal */}
      {purchaseOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portrait-buy-title"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4"
        >
          <div className="my-8 max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white text-[#111111]">
            <div className="grid sm:grid-cols-12">
              <div className="bg-[#111111] text-white sm:col-span-5">
                <img
                  src={selectedEdition.image}
                  alt={selectedEdition.title}
                  className="aspect-[4/5] w-full object-cover"
                />
                <div className="p-5">
                  <p className="text-xs font-semibold text-[#F5A000]">{selectedEdition.medium}</p>
                  <h3 id="portrait-buy-title" className="mt-1 text-xl font-bold text-white">
                    {selectedEdition.title}
                  </h3>
                  <p className="mt-1 text-xs text-white/75">{selectedEdition.dimensions}</p>
                  {inspiredBy && (
                    <p className="mt-2 text-[11px] text-white/70">
                      CNN Tribute Style · {inspiredBy}
                    </p>
                  )}
                  <p className="mt-3 text-2xl font-bold text-[#F5A000]">
                    ₦{selectedEdition.priceNaira.toLocaleString()}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 sm:col-span-7 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-lg font-bold text-[#111111]">Get Your Own Portrait</h4>
                    <p className="text-xs text-[#475569]">
                      Delivered to your door with an official Slum Art receipt.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPurchaseOpen(false)}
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
                  <label className="block text-xs font-semibold text-[#111111]">
                    Portrait Edition &amp; Price
                  </label>
                  <select
                    value={selectedEdition.id}
                    onChange={(e) => {
                      const found = GALLERY_ARTWORKS.find((a) => a.id === e.target.value);
                      if (found) setSelectedEdition(found);
                    }}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm focus:border-[#F5A000] focus:outline-none focus:ring-2 focus:ring-[#F5A000]/25"
                  >
                    {GALLERY_ARTWORKS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} — ₦{item.priceNaira.toLocaleString()} ({item.dimensions})
                      </option>
                    ))}
                  </select>
                </div>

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
                    : `Pay ₦${selectedEdition.priceNaira.toLocaleString()} & Get Receipt →`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
