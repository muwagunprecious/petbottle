'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';

type Currency = 'NGN' | 'USD';

const SPONSOR_TIERS = [
  {
    id: 'meals',
    shortNgn: '₦12.5k',
    exactNgn: 12500,
    shortUsd: '$8',
    exactUsd: 8,
    label: 'Meals',
    ctaLabel: "Fund 1 Child's Meals",
    badge: null,
  },
  {
    id: 'term',
    shortNgn: '₦43.7k',
    exactNgn: 43750,
    shortUsd: '$30',
    exactUsd: 30,
    label: '1 Term',
    ctaLabel: "Sponsor 1 Child's Tuition",
    badge: 'MOST DIRECT',
  },
  {
    id: 'year',
    shortNgn: '₦125k',
    exactNgn: 125000,
    shortUsd: '$85',
    exactUsd: 85,
    label: 'Full Year',
    ctaLabel: 'Sponsor Full School Year',
    badge: null,
  },
  {
    id: 'fellowship',
    shortNgn: '₦312k',
    exactNgn: 312000,
    shortUsd: '$210',
    exactUsd: 210,
    label: 'Fellowship',
    ctaLabel: 'Sponsor Full Fellowship',
    badge: null,
  },
] as const;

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

export function MentorshipSupportSection() {
  const [currency, setCurrency] = useState<Currency>('NGN');
  const [selectedId, setSelectedId] = useState<string>('term');

  // Fast Paystack sponsorship checkout modal
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState('');

  const selectedTier = SPONSOR_TIERS.find((t) => t.id === selectedId) ?? SPONSOR_TIERS[1];
  const formattedExact =
    currency === 'NGN'
      ? `₦${selectedTier.exactNgn.toLocaleString('en-NG')}`
      : `$${selectedTier.exactUsd.toLocaleString('en-US')} (₦${selectedTier.exactNgn.toLocaleString('en-NG')})`;

  const buttonAmount =
    currency === 'NGN'
      ? `₦${selectedTier.exactNgn.toLocaleString('en-NG')}`
      : `$${selectedTier.exactUsd.toLocaleString('en-US')}`;

  function openCheckout() {
    warmPaystack();
    setError('');
    setRedirecting(false);
    setModalOpen(true);
  }

  async function handleSponsorSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || redirecting) return;
    setError('');

    if (fullName.trim().length < 2) return setError('Enter your full name.');
    if (!email.trim()) return setError('Enter your email address.');

    setSubmitting(true);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          amount: selectedTier.exactNgn,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.authorizationUrl) {
        throw new Error(data?.error || 'Could not start sponsorship checkout.');
      }
      setRedirecting(true);
      window.location.assign(data.authorizationUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start sponsorship checkout.');
      setSubmitting(false);
    }
  }

  return (
    <section
      id="mentorship-support"
      className="relative overflow-hidden border-t border-white/5 bg-[#080A10] py-16 text-white sm:py-24"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, rgba(255,255,255,0.014) 0px, rgba(255,255,255,0.014) 1px, transparent 1px, transparent 5px), radial-gradient(circle at 50% 52%, rgba(245,158,11,0.12), transparent 46%)',
      }}
    >
      <style jsx global>{`
        @keyframes sa-boy-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes sa-sun-pulse {
          0%, 100% { box-shadow: 0 0 65px rgba(245,158,11,0.34), inset 0 0 36px rgba(254,240,138,0.35); }
          50% { box-shadow: 0 0 92px rgba(245,158,11,0.5), inset 0 0 48px rgba(254,240,138,0.5); }
        }
        .sa-boy-breathe {
          animation: sa-boy-float 4.2s ease-in-out infinite;
        }
        .sa-sun-orb {
          animation: sa-sun-pulse 4.8s ease-in-out infinite;
        }
      `}</style>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-8 lg:grid-cols-[1.08fr_0.96fr_0.86fr] lg:gap-6">
        {/* Left: Urgent Humanitarian Need + Sponsorship Tier Selector */}
        <div className="order-3 lg:order-1">
          <span className="inline-flex items-center rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#F59E0B]">
            URGENT HUMANITARIAN NEED
          </span>

          <p className="mt-4 max-w-md text-sm leading-6 text-white/80 sm:text-[15px]">
            In Ijora Badia, many children lack access to quality education. A gift of{' '}
            <strong className="font-extrabold text-[#F59E0B]">{formattedExact}</strong> supports a child&apos;s
            education at Slum Art PET Bottle School, covering tuition, school uniforms, and daily hot meals.
          </p>

          <div className="mt-5 rounded-2xl border border-white/10 bg-[#0D1018]/95 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/55">
                CHOOSE SPONSORSHIP
              </span>

              <div className="inline-flex rounded-full border border-white/15 bg-[#07090E] p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    currency === 'USD' ? 'bg-white text-[#090B12]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  $ USD
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('NGN')}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    currency === 'NGN' ? 'bg-white text-[#090B12]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  ₦ NGN
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SPONSOR_TIERS.map((tier) => {
                const active = tier.id === selectedId;
                const priceDisplay = currency === 'NGN' ? tier.shortNgn : tier.shortUsd;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedId(tier.id)}
                    className={`relative rounded-xl border px-2 py-3 text-center transition-all ${
                      active
                        ? 'border-[#F59E0B] bg-[#F59E0B]/12 shadow-[0_0_24px_rgba(245,158,11,0.18)]'
                        : 'border-white/10 bg-[#121622] hover:border-white/25'
                    }`}
                  >
                    {tier.badge && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F59E0B] px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-[#090B12]">
                        {tier.badge}
                      </span>
                    )}
                    <p className={`text-base font-extrabold sm:text-lg ${active ? 'text-[#F59E0B]' : 'text-white'}`}>
                      {priceDisplay}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-white/60">{tier.label}</p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openCheckout}
              onMouseEnter={warmPaystack}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-extrabold text-[#090B12] shadow-[0_10px_28px_rgba(245,158,11,0.35)] transition-transform hover:scale-[1.01] hover:bg-[#FBBF24]"
            >
              {selectedTier.ctaLabel} • {buttonAmount}
            </button>

            <p className="mt-3 text-center text-[10px] font-medium tracking-wide text-white/45 sm:text-[11px]">
              Official Paystack Escrow &nbsp;•&nbsp; 100% Direct Model &nbsp;•&nbsp; RC: 139169
            </p>
          </div>
        </div>

        {/* Center: Glowing Sun Orb + Animated Smiling Boy Exact Replica */}
        <div className="order-2 relative flex items-end justify-center pt-2 lg:order-2 lg:pt-0">
          <div className="relative flex h-[320px] w-[320px] items-end justify-center sm:h-[390px] sm:w-[390px]">
            {/* Warm Amber Sun Sphere */}
            <div
              aria-hidden="true"
              className="sa-sun-orb absolute inset-x-3 top-0 bottom-8 rounded-full bg-gradient-to-b from-[#FBBF24] via-[#F59E0B] to-[#EA580C]"
            />

            {/* Animated Boy Cutout positioned in lower portion of the orb just like reference */}
            <div className="sa-boy-breathe relative z-10 w-[155px] sm:w-[184px]">
              <Image
                src="/slumart-ui/mentorship-boy.png"
                alt="Smiling child student of Slum Art PET Bottle School in Ijora Badia"
                width={330}
                height={594}
                sizes="(max-width: 640px) 155px, 184px"
                className="h-auto w-full select-none object-contain drop-shadow-[0_16px_26px_rgba(9,11,18,0.6)]"
              />
            </div>
          </div>
        </div>

        {/* Right: Mentorship and support Giant Typography */}
        <div className="order-1 text-center lg:order-3 lg:pl-4 lg:text-left">
          <h2 className="text-4xl font-black leading-[0.96] tracking-tight sm:text-6xl lg:text-[68px]">
            <span className="block text-white">Mentorship</span>
            <span className="block text-[#F59E0B]">and</span>
            <span className="block text-[#F59E0B]">support</span>
          </h2>
        </div>
      </div>

      {/* Fast Paystack Sponsorship Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !submitting) setModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSponsorSubmit}
            className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-amber-500/35 bg-[#0D1018] p-5 text-white shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#F59E0B]">
                  Slum Art PET Bottle School
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-white">
                  {selectedTier.ctaLabel}
                </h3>
                <p className="mt-1 text-xs text-white/65">
                  Contribution: <strong className="text-[#F59E0B]">{formattedExact}</strong>
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 text-lg text-white hover:bg-white/10"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-white/75">
                Full Name
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#141926] px-3.5 text-base font-normal text-white outline-none focus:border-[#F59E0B] sm:text-sm"
                />
              </label>

              <label className="block text-xs font-bold uppercase tracking-wider text-white/75">
                Email Address (for receipt)
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#141926] px-3.5 text-base font-normal text-white outline-none focus:border-[#F59E0B] sm:text-sm"
                />
              </label>
            </div>

            {error && <p className="mt-3 text-xs font-semibold text-red-400">{error}</p>}
            {redirecting && <p className="mt-3 text-xs font-bold text-[#F59E0B]">Opening Paystack checkout…</p>}

            <button
              type="submit"
              disabled={submitting || redirecting}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#F59E0B] px-5 text-sm font-extrabold text-[#090B12] hover:bg-[#FBBF24] disabled:opacity-60"
            >
              {redirecting
                ? 'Opening Paystack…'
                : submitting
                  ? 'Starting checkout…'
                  : `Continue to Paystack • ₦${selectedTier.exactNgn.toLocaleString('en-NG')}`}
            </button>
            <p className="mt-2.5 text-center text-[11px] text-white/50">
              100% Direct Allocation • Verified immediately in Supabase.
            </p>
          </form>
        </div>
      )}
    </section>
  );
}
