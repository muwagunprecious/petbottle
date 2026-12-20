'use client';

import { useState, type FormEvent } from 'react';
import { COLLECTOR_ARTWORKS, type ArtworkItem } from '@/components/slumart/artworks';

export function GetArtworksSection() {
  const [selectedArt, setSelectedArt] = useState<ArtworkItem | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function openArtworkModal(art: ArtworkItem) {
    setSelectedArt(art);
    setStep(1);
    setError('');
    setSubmitting(false);
  }

  function closeModal() {
    if (submitting) return;
    setSelectedArt(null);
    setError('');
  }

  function handleEmailNext(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setStep(2);
  }

  function handlePhoneNext(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    setStep(3);
  }

  async function handleAddressSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedArt || submitting) return;
    setError('');
    if (address.trim().length < 5) {
      setError('Please enter your complete delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/artwork-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artworkId: selectedArt.id,
          buyerEmail: email.trim(),
          buyerPhone: phone.trim(),
          houseAddress: address.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.authorizationUrl) {
        throw new Error(data?.error || 'Could not start artwork checkout.');
      }
      window.location.assign(data.authorizationUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start payment. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <section
        id="artworks"
        className="border-t border-[#E2E8F0] bg-white py-16 lg:py-24 px-4 text-[#111111]"
      >
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-[#FEF3C7] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                Collector Editions · ₦500,000
              </span>
              <h2 className="mt-3 text-[1.9rem] sm:text-[2.45rem] leading-[1.12] tracking-[-0.02em] font-extrabold text-[#111111]">
                Get Your Artworks Here
              </h2>
              <p className="mt-3 text-base leading-[1.6] text-[#475569]">
                Acquire an original handcrafted Slum Art collage portrait for ₦500,000. Every
                artwork purchased directly funds PET-bottle school construction across Nigeria.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {COLLECTOR_ARTWORKS.map((art) => (
              <article
                key={art.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#111111] hover:shadow-[0_14px_30px_rgba(17,17,17,0.08)]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#111111] p-2.5">
                  <img
                    src={art.image}
                    alt={`${art.title} — Original Slum Art Collage`}
                    loading="lazy"
                    className="h-full w-full rounded-lg object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-4 top-4 rounded-full bg-[#F5A000] px-3 py-1 text-xs font-extrabold text-[#111111] shadow">
                    ₦500,000
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <h3 className="text-base font-extrabold text-[#111111]">{art.title}</h3>
                    <p className="mt-1 text-xs text-[#64748B]">{art.medium}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openArtworkModal(art)}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#111111] px-4 text-xs font-extrabold uppercase tracking-[0.03em] text-white transition hover:bg-[#F5A000] hover:text-[#111111]"
                  >
                    Get Artwork · ₦500,000
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Progressive 3-Step Collector Modal: Email -> Phone -> Delivery Address */}
      {selectedArt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="artwork-order-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-[#111111] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Strip */}
            <div className="flex items-center justify-between bg-[#111111] px-6 py-4 text-white">
              <span className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#F5A000]">
                Step {step} of 3 · ₦500,000
              </span>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close artwork order dialog"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-xs font-bold text-white hover:border-[#F5A000] hover:text-[#F5A000]"
              >
                ✕
              </button>
            </div>

            {/* Selected Artwork Preview */}
            <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
              <img
                src={selectedArt.image}
                alt={selectedArt.title}
                className="h-16 w-14 shrink-0 rounded-lg border border-[#111111] object-cover object-top"
              />
              <div className="min-w-0">
                <h3 id="artwork-order-title" className="truncate text-base font-extrabold text-[#111111]">
                  {selectedArt.title}
                </h3>
                <p className="text-xs font-bold text-[#B45309]">₦500,000 · Framed Original</p>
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
                    <label htmlFor="art-email" className="block text-sm font-bold text-[#111111]">
                      Your Email Address
                    </label>
                    <input
                      id="art-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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
                    <label htmlFor="art-phone" className="block text-sm font-bold text-[#111111]">
                      Your Phone Number
                    </label>
                    <input
                      id="art-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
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
                    <label htmlFor="art-address" className="block text-sm font-bold text-[#111111]">
                      Delivery Address
                    </label>
                    <textarea
                      id="art-address"
                      rows={3}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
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
                      {submitting ? 'Opening Checkout...' : 'Pay ₦500,000 →'}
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
