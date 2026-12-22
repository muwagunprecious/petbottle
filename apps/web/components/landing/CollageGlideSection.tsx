'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { GALLERY_ARTWORKS } from '@/components/slumart/artworks';
import { cnnReporters, type CnnReporter } from '@/components/slumart/cnnReporters';

export function CollageGlideSection() {
  const [paused, setPaused] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<CnnReporter | null>(null);
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const selectedEdition = GALLERY_ARTWORKS[0]!;
  const [inspiredBy, setInspiredBy] = useState<CnnReporter | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [houseAddress, setHouseAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Duplicate CNN portraits once so the horizontal track glides seamlessly without gaps.
  const glidingReporters = [...cnnReporters, ...cnnReporters];

  function openLetter(reporter: CnnReporter) {
    setSelectedLetter(reporter);
  }

  function openPurchase(reporter?: CnnReporter | null) {
    setSelectedLetter(null);
    setInspiredBy(reporter ?? null);
    setStep(1);
    setError('');
    setSubmitting(false);
    setPurchaseOpen(true);
  }

  function closePurchaseModal() {
    if (submitting) return;
    setPurchaseOpen(false);
    setError('');
  }

  useEffect(() => {
    const handler = () => openPurchase(null);
    window.addEventListener('slumart:open-portrait-purchase', handler);
    return () => window.removeEventListener('slumart:open-portrait-purchase', handler);
  }, []);

  function handleEmailNext(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!buyerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setStep(2);
  }

  function handlePhoneNext(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (buyerPhone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    setStep(3);
  }

  async function handleAddressSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedEdition || submitting) return;
    setError('');

    if (houseAddress.trim().length < 5) {
      setError('Please enter your complete delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/artwork-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artworkId: selectedEdition.id,
          buyerEmail: buyerEmail.trim(),
          buyerPhone: buyerPhone.trim(),
          houseAddress: houseAddress.trim(),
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
          <div className="max-w-3xl">
            <h2 className="text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
              CNN #MyFreedomDay Collage Collection
            </h2>
            <p className="mt-3 text-base sm:text-[1.125rem] leading-[1.6] text-[#475569]">
              Handcrafted recycled-paper mosaic portraits of CNN anchors and reporters, created by
              Slum Art Foundation youth as a celebration of creativity, freedom, and the power of
              art to change lives.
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

      {/* Progressive 3-Step Portrait Order Modal matching Get Your Artworks Here */}
      {purchaseOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portrait-buy-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={closePurchaseModal}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-[#111111] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Strip */}
            <div className="flex items-center justify-between bg-[#111111] px-6 py-4 text-white">
              <span className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#F5A000]">
                Step {step} of 3 · ₦{selectedEdition.priceNaira.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={closePurchaseModal}
                aria-label="Close portrait purchase modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-xs font-bold text-white hover:border-[#F5A000] hover:text-[#F5A000]"
              >
                ✕
              </button>
            </div>

            {/* Selected Portrait Preview */}
            <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
              <img
                src={inspiredBy?.portraitImage || selectedEdition.image}
                alt={inspiredBy?.name || selectedEdition.title}
                className="h-16 w-14 shrink-0 rounded-lg border border-[#111111] object-cover object-top"
              />
              <div className="min-w-0">
                <h3 id="portrait-buy-title" className="truncate text-base font-extrabold text-[#111111]">
                  {inspiredBy ? `${inspiredBy.name} · ${selectedEdition.title}` : selectedEdition.title}
                </h3>
                <p className="text-xs font-bold text-[#B45309]">
                  ₦{selectedEdition.priceNaira.toLocaleString()} · {selectedEdition.dimensions}
                </p>
              </div>
            </div>

            <div className="p-6">
              {error && (
                <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-800">
                  {error}
                </div>
              )}

              {/* STEP 1: Email -> Next */}
              {step === 1 && (
                <form onSubmit={handleEmailNext} className="space-y-4">
                  <div>
                    <label htmlFor="collage-email" className="block text-sm font-bold text-[#111111]">
                      Your Email Address
                    </label>
                    <input
                      id="collage-email"
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="collector@example.com"
                      className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#CBD5E1] px-4 text-base text-[#111111] outline-none focus:border-[#111111]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Next →
                  </button>
                </form>
              )}

              {/* STEP 2: Phone Number -> Next */}
              {step === 2 && (
                <form onSubmit={handlePhoneNext} className="space-y-4">
                  <div>
                    <label htmlFor="collage-phone" className="block text-sm font-bold text-[#111111]">
                      Your Phone Number
                    </label>
                    <input
                      id="collage-phone"
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#CBD5E1] px-4 text-base text-[#111111] outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setStep(1);
                      }}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#CBD5E1] px-5 text-sm font-bold text-[#111111] hover:border-[#111111]"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="inline-flex flex-1 min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                    >
                      Next →
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: Delivery Address -> Pay */}
              {step === 3 && (
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="collage-address" className="block text-sm font-bold text-[#111111]">
                      Delivery Address
                    </label>
                    <textarea
                      id="collage-address"
                      rows={3}
                      required
                      value={houseAddress}
                      onChange={(e) => setHouseAddress(e.target.value)}
                      placeholder="House number, street, city, and state"
                      className="mt-2 w-full rounded-xl border-2 border-[#CBD5E1] px-4 py-3 text-base text-[#111111] outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setError('');
                        setStep(2);
                      }}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#CBD5E1] px-5 text-sm font-bold text-[#111111] hover:border-[#111111]"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex flex-1 min-h-[48px] items-center justify-center rounded-full bg-[#111111] px-6 text-sm font-extrabold text-white transition hover:bg-[#F5A000] hover:text-[#111111] disabled:opacity-60"
                    >
                      {submitting
                        ? 'Opening Checkout...'
                        : `Pay ₦${selectedEdition.priceNaira.toLocaleString()} →`}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
