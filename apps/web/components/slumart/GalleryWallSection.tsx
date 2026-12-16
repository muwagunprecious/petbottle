'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { GALLERY_ARTWORKS, type ArtworkItem } from './artworks';

const STATES = [
  'Lagos', 'Abuja (FCT)', 'Ogun', 'Oyo', 'Rivers', 'Enugu', 'Anambra', 'Delta',
  'Edo', 'Kaduna', 'Kano', 'Kwara', 'Ondo', 'Osun', 'Akwa Ibom', 'Cross River',
  'Abia', 'Imo', 'Plateau', 'Benue', 'Other / International',
];

let paystackWarmed = false;
function warmPaystack() {
  if (paystackWarmed || typeof document === 'undefined') return;
  paystackWarmed = true;
  for (const rel of ['dns-prefetch', 'preconnect'] as const) {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = 'https://checkout.paystack.com';
    document.head.appendChild(link);
  }
}

export function GalleryWallSection() {
  const [items, setItems] = useState<ArtworkItem[]>(GALLERY_ARTWORKS);
  const [activeIndex, setActiveIndex] = useState(3);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // Selected portrait for the Buy Modal
  const [selectedArt, setSelectedArt] = useState<ArtworkItem | null>(null);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [houseAddress, setHouseAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Lagos');
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState('');

  const prev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIndex((i) => (i + 1) % items.length);

  function openBuyModal(art: ArtworkItem, idx: number) {
    warmPaystack();
    setActiveIndex(idx);
    setSelectedArt(art);
    setError('');
    setRedirecting(false);
  }

  function handleDrop(targetIdx: number) {
    if (dragIdx === null || dragIdx === targetIdx) return;
    setItems((current) => {
      const copy = [...current];
      const moved = copy[dragIdx];
      const target = copy[targetIdx];
      if (!moved || !target) return current;
      copy[dragIdx] = target;
      copy[targetIdx] = moved;
      return copy;
    });
    setActiveIndex(targetIdx);
    setDragIdx(null);
  }

  async function handleBuySubmit(event: FormEvent) {
    event.preventDefault();
    if (!selectedArt || submitting || redirecting) return;
    setError('');

    if (buyerName.trim().length < 2) return setError('Enter your full name.');
    if (!buyerEmail.trim()) return setError('Enter your email address.');
    if (buyerPhone.trim().length < 7) return setError('Enter a valid phone number.');
    if (houseAddress.trim().length < 5) return setError('Enter your full house delivery address.');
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
        throw new Error(data?.error || 'Could not start portrait checkout.');
      }
      setRedirecting(true);
      window.location.assign(data.authorizationUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start portrait checkout.');
      setSubmitting(false);
    }
  }

  const windowOffsets = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <section id="collage" className="relative overflow-hidden bg-[#FAF9F6] py-16 text-[#18181B] sm:py-20">
      <div className="mx-auto max-w-7xl px-5 text-center sm:px-8">
        <p className="text-base font-medium text-[#27272A] sm:text-lg">
          A gallery wall you can rearrange, right on the page.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Click any portrait to view details, enter your house delivery address, and buy with instant receipt — or drag frames to rearrange.
        </p>
      </div>

      {/* Museum gallery rail */}
      <div
        className="relative mt-8 sm:mt-10"
        onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX;
          const dx = endX - touchStartX;
          if (Math.abs(dx) > 40) {
            if (dx > 0) prev();
            else next();
          }
          setTouchStartX(null);
        }}
      >
        <div className="h-[3px] w-full bg-gradient-to-b from-zinc-300 to-zinc-100 shadow-sm" />

        <button
          type="button"
          onClick={prev}
          aria-label="Previous artwork"
          className="absolute left-1.5 top-1/2 z-30 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-lg font-bold text-zinc-700 shadow-md transition-transform hover:scale-105 sm:left-6 sm:h-11 sm:w-11"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next artwork"
          className="absolute right-1.5 top-1/2 z-30 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-lg font-bold text-zinc-700 shadow-md transition-transform hover:scale-105 sm:right-6 sm:h-11 sm:w-11"
        >
          ›
        </button>

        <div className="mx-auto flex max-w-[1440px] items-start justify-center gap-5 overflow-hidden px-12 pb-8 pt-0 sm:gap-7 sm:px-6">
          {windowOffsets.map((offset) => {
            const idx = (activeIndex + offset + items.length) % items.length;
            const art = items[idx]!;
            const isCenter = offset === 0;
            const frameBorder =
              art.frame === 'wood'
                ? 'border-[10px] border-[#C69C6D] ring-1 ring-[#9C754B]'
                : art.frame === 'black'
                  ? 'border-[10px] border-[#1F2128] ring-1 ring-black/40'
                  : 'border-[9px] border-[#D4D4D8] ring-1 ring-zinc-400';

            return (
              <div
                key={`${art.id}-${offset}`}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                onClick={() => openBuyModal(art, idx)}
                className={`relative flex shrink-0 cursor-pointer flex-col items-center transition-all duration-300 ${
                  Math.abs(offset) === 3
                    ? 'hidden xl:flex opacity-75'
                    : Math.abs(offset) === 2
                      ? 'hidden lg:flex opacity-90'
                      : Math.abs(offset) === 1
                        ? 'hidden sm:flex opacity-95'
                        : 'flex'
                } ${isCenter ? 'z-20 sm:scale-105' : 'z-10 scale-95 hover:scale-100'}`}
              >
                {isCenter && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-10 top-6 -z-10 h-80 rounded-full bg-amber-300/35 blur-3xl"
                  />
                )}

                {/* Brass hook + wire + picture lamp */}
                <div className="flex flex-col items-center">
                  <div className="h-5 w-1.5 rounded-b bg-gradient-to-b from-[#B48A3E] to-[#D6AE5A]" />
                  <svg width="84" height="28" viewBox="0 0 84 28" className="-mt-1" aria-hidden="true">
                    <line x1="42" y1="0" x2="14" y2="26" stroke="#71717A" strokeWidth="1" />
                    <line x1="42" y1="0" x2="70" y2="26" stroke="#71717A" strokeWidth="1" />
                  </svg>
                  <div
                    className={`-mt-2 mb-1.5 h-2 w-20 rounded-full ${
                      isCenter
                        ? 'bg-gradient-to-r from-[#D4A441] via-[#FDE68A] to-[#D4A441] shadow-[0_6px_20px_rgba(245,158,11,0.75)]'
                        : 'bg-gradient-to-r from-[#9A7B38] via-[#C9A85B] to-[#9A7B38]'
                    }`}
                  />
                </div>

                {/* Museum frame + artwork */}
                <div
                  className={`group relative bg-[#F5F3EE] p-2.5 shadow-[0_18px_36px_rgba(0,0,0,0.16)] sm:p-3 ${frameBorder} ${
                    isCenter ? 'w-[196px] sm:w-[235px]' : 'w-[164px] sm:w-[190px]'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-200">
                    <Image src={art.image} alt={art.title} fill sizes="240px" className="object-cover" />
                    <div
                      className={`absolute inset-0 flex items-end justify-center p-2.5 transition-all sm:p-3 ${
                        isCenter
                          ? 'bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-100 sm:bg-black/0 sm:bg-none sm:opacity-0 sm:group-hover:bg-black/35 sm:group-hover:opacity-100'
                          : 'bg-black/0 opacity-0 group-hover:bg-black/35 group-hover:opacity-100'
                      }`}
                    >
                      <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#111216] shadow">
                        View &amp; Buy
                      </span>
                    </div>
                  </div>
                </div>

                {/* Price pill */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); openBuyModal(art, idx); }}
                  className={`mt-4 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold shadow-sm transition-colors ${
                    isCenter
                      ? 'border-zinc-200 bg-white text-zinc-900 hover:border-amber-500'
                      : 'border-zinc-200/80 bg-white/90 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {isCenter && <span className="h-2 w-2 rounded-full bg-teal-500" />}
                  <span>₦{art.priceNaira.toLocaleString('en-NG')}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Dot pagination bar */}
        <div className="mt-4 flex justify-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-zinc-200/75 px-4 py-2">
            {items.map((art, idx) => (
              <button
                key={art.id}
                type="button"
                aria-label={`View ${art.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIndex ? 'w-5 bg-zinc-900' : 'w-1.5 bg-zinc-400 hover:bg-zinc-600'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* View & Buy Portrait Modal with House Delivery Address */}
      {selectedArt && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => { if (e.target === e.currentTarget && !submitting) setSelectedArt(null); }}
        >
          <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-[#111216] bg-[#FAF9F6] text-[#111216] shadow-2xl">
            <div className="grid md:grid-cols-[0.88fr_1.12fr]">
              {/* Left: Portrait preview & price */}
              <div className="flex flex-col justify-between bg-[#111216] p-5 text-white sm:p-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-400">
                      Original Slum Art Portrait
                    </p>
                    <button
                      type="button"
                      aria-label="Close"
                      disabled={submitting}
                      onClick={() => setSelectedArt(null)}
                      className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-lg text-white hover:bg-white/10 md:hidden"
                    >
                      ×
                    </button>
                  </div>
                  <div className="mx-auto mt-4 max-w-[180px] overflow-hidden rounded-xl border-4 border-[#C69C6D] bg-[#F5F3EE] p-2 sm:max-w-[220px] md:max-w-none">
                    <div className="relative aspect-[3/4] w-full overflow-hidden">
                      <Image src={selectedArt.image} alt={selectedArt.title} fill className="object-cover" />
                    </div>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold sm:mt-5 sm:text-2xl">{selectedArt.title}</h3>
                  <p className="mt-1 text-xs text-white/65">{selectedArt.medium}</p>
                  <p className="mt-0.5 text-xs text-white/55">{selectedArt.dimensions}</p>
                </div>

                <div className="mt-5 border-t border-white/15 pt-4 sm:mt-6">
                  <p className="text-xs uppercase tracking-wider text-white/55">Portrait Price</p>
                  <p className="mt-1 text-2xl font-black text-amber-400 sm:text-3xl">
                    ₦{selectedArt.priceNaira.toLocaleString('en-NG')}
                  </p>
                  <p className="mt-1 text-[11px] text-white/60">
                    Includes official receipt &amp; doorstep delivery to your house address.
                  </p>
                </div>
              </div>

              {/* Right: Buyer & House Delivery Form */}
              <form onSubmit={handleBuySubmit} className="p-5 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="text-lg font-extrabold text-[#111216] sm:text-xl">Buy This Portrait</h4>
                    <p className="mt-1 text-xs text-zinc-500">
                      Enter your contact &amp; house address for delivery. You&apos;ll get an official receipt immediately after payment.
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    disabled={submitting}
                    onClick={() => setSelectedArt(null)}
                    className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-zinc-300 text-lg hover:bg-zinc-200 md:grid"
                  >
                    ×
                  </button>
                </div>

                <div className="mt-5 space-y-3.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    Full Name
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-base font-normal outline-none focus:border-[#111216] sm:text-sm"
                    />
                  </label>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Email (for receipt)
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={buyerEmail}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-base font-normal outline-none focus:border-[#111216] sm:text-sm"
                      />
                    </label>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Phone Number
                      <input
                        type="tel"
                        required
                        autoComplete="tel"
                        value={buyerPhone}
                        onChange={(e) => setBuyerPhone(e.target.value)}
                        placeholder="+234..."
                        className="mt-1.5 h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-base font-normal outline-none focus:border-[#111216] sm:text-sm"
                      />
                    </label>
                  </div>

                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                    House Delivery Address
                    <textarea
                      required
                      rows={2}
                      value={houseAddress}
                      onChange={(e) => setHouseAddress(e.target.value)}
                      placeholder="House number, street name, estate / area"
                      className="mt-1.5 w-full resize-none rounded-lg border border-zinc-300 bg-white p-3 text-base font-normal outline-none focus:border-[#111216] sm:text-sm"
                    />
                  </label>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      City
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Lekki / Ikeja"
                        className="mt-1.5 h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-base font-normal outline-none focus:border-[#111216] sm:text-sm"
                      />
                    </label>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                      State
                      <select
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 text-base font-normal outline-none focus:border-[#111216] sm:text-sm"
                      >
                        {STATES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                {error && <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>}
                {redirecting && <p className="mt-3 text-xs font-bold text-[#111216]">Opening Paystack checkout…</p>}

                <button
                  type="submit"
                  disabled={submitting || redirecting}
                  className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] px-6 text-sm font-extrabold text-[#111216] shadow-md transition-transform hover:scale-[1.01] disabled:opacity-60"
                >
                  {redirecting
                    ? 'Opening Paystack…'
                    : submitting
                      ? 'Preparing checkout…'
                      : `Buy Portrait — ₦${selectedArt.priceNaira.toLocaleString('en-NG')}`}
                </button>
                <p className="mt-2.5 text-center text-[11px] text-zinc-500">
                  Secured by Paystack · Order &amp; delivery address saved in Supabase.
                </p>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
