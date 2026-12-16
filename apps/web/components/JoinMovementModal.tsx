'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type FormEvent } from 'react';

const DECK_PAGES = [1, 2, 3, 4, 5, 6, 7] as const;

/** Remembers ?ref=CODE from an invite link so it survives navigation until the visitor pays. */
function getStoredReferral(): string | undefined {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('ref');
    if (fromUrl && /^[A-Za-z0-9]{6,12}$/.test(fromUrl)) localStorage.setItem('bb_ref', fromUrl.toUpperCase());
    return localStorage.getItem('bb_ref') || undefined;
  } catch {
    return undefined;
  }
}

let paystackPreconnected = false;
function warmPaystackConnection() {
  if (paystackPreconnected || typeof document === 'undefined') return;
  paystackPreconnected = true;
  for (const rel of ['dns-prefetch', 'preconnect'] as const) {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = 'https://checkout.paystack.com';
    document.head.appendChild(link);
  }
}

export function JoinMovementModal({ label = 'Join the Guinness World Record', className = 'btn btn-primary' }: { label?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'intro' | 'about' | 'document' | 'form'>('intro');
  const [reachedDocEnd, setReachedDocEnd] = useState(false);
  const docScrollRef = useRef<HTMLDivElement>(null);
  const lastPageRef = useRef<HTMLDivElement>(null);
  const [delivery, setDelivery] = useState<'digital' | 'house'>('digital');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('1000');
  const [houseAddress, setHouseAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState('');

  function openModal() {
    warmPaystackConnection();
    setStep('intro');
    setReachedDocEnd(false);
    setError('');
    setRedirecting(false);
    setOpen(true);
  }

  function handleDocScroll() {
    const el = docScrollRef.current;
    if (!el || reachedDocEnd) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 48) {
      setReachedDocEnd(true);
    }
  }

  useEffect(() => {
    if (!open || step !== 'document') return;
    const root = docScrollRef.current;
    const target = lastPageRef.current;
    if (!root || !target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReachedDocEnd(true);
        }
      },
      { root, threshold: 0.35 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [open, step]);

  async function submitRegistration(event?: FormEvent) {
    event?.preventDefault();
    if (submitting || redirecting) return;
    setError('');

    const amount = Number(monthlyAmount);
    if (fullName.trim().length < 2) return setError('Enter your full name.');
    if (!email.trim()) return setError('Enter a valid email address.');
    if (amount < 1000) return setError('The minimum monthly contribution is ₦1,000.');
    if (delivery === 'house' && (!houseAddress.trim() || !city.trim() || !stateName)) {
      return setError('Enter your address, city and state for physical delivery.');
    }

    setSubmitting(true);
    try {
      // Single round-trip: saves registration to Supabase and initializes Paystack together.
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          country: 'Nigeria',
          monthlyAmount: amount,
          deliveryType: delivery,
          deliveryEmail: delivery === 'digital' ? email : undefined,
          houseAddress: delivery === 'house' ? houseAddress : undefined,
          city: delivery === 'house' ? city : undefined,
          state: delivery === 'house' ? stateName : undefined,
          termsAccepted: true,
          referredByCode: getStoredReferral(),
          startPayment: true,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.authorizationUrl) {
        throw new Error(payload?.error || 'Could not start payment.');
      }
      setRedirecting(true);
      window.location.assign(payload.authorizationUrl);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Registration could not be completed.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={openModal} onMouseEnter={warmPaystackConnection}>{label}</button>
      {open && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-3 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-labelledby="join-title" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) setOpen(false); }}>
          {step === 'intro' ? (
            <div className="max-h-[92dvh] w-full max-w-xl overflow-y-auto border-2 border-ink bg-canvas p-5 text-ink shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-amber">Join the Guinness World Record</p>
                  <h2 id="join-title" className="display mt-2 text-2xl sm:text-4xl">
                    BEFORE YOU CONTINUE
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  className="h-11 w-11 shrink-0 border border-ink text-xl font-black hover:bg-black/5"
                  onClick={() => setOpen(false)}
                >
                  ×
                </button>
              </div>

              <div className="mt-5 border-2 border-ink bg-white p-5 sm:p-6">
                <p className="text-base font-semibold leading-7 text-ink sm:text-lg">
                  Support the 12-month movement with a minimum monthly donation of{' '}
                  <strong className="font-black text-amber">₦1,000</strong>. No account required — pay, join the
                  waitlist, and get your referral link immediately to refer{' '}
                  <strong className="font-black">3 people</strong> and get your access to the Guinness World Record,
                  and you have to be an <strong className="font-black">active volunteer for 1 year</strong>.
                </p>
              </div>

              <ul className="mt-4 grid gap-2.5 text-xs font-bold uppercase tracking-wider text-ink/80 sm:grid-cols-3">
                <li className="border border-ink/20 bg-amber/20 px-3 py-2.5 text-center">Min. ₦1,000 / month</li>
                <li className="border border-ink/20 bg-amber/20 px-3 py-2.5 text-center">Refer 3 People</li>
                <li className="border border-ink/20 bg-amber/20 px-3 py-2.5 text-center">1-Year Active Volunteer</li>
              </ul>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setStep('about')}
                  className="btn btn-primary flex-1"
                >
                  Next →
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn bg-white sm:w-auto"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : step === 'about' ? (
            <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto border-2 border-ink bg-canvas p-5 text-ink shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-amber">Who We Are · RC: 139169</p>
                  <h2 id="join-title" className="display mt-2 text-2xl sm:text-4xl">
                    SLUM ART FOUNDATION
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  className="h-11 w-11 shrink-0 border border-ink text-xl font-black hover:bg-black/5"
                  onClick={() => setOpen(false)}
                >
                  ×
                </button>
              </div>

              <div className="mt-5 grid items-center gap-6 md:grid-cols-[0.82fr_1.18fr]">
                {/* Left: Comic Book Cover */}
                <div className="mx-auto w-full max-w-[230px] overflow-hidden rounded-xl border-2 border-ink bg-[#121520] shadow-lg md:max-w-none">
                  <div className="bg-amber px-3 py-1.5 text-center text-[10px] font-black uppercase tracking-widest text-ink">
                    Guinness World Record Comic
                  </div>
                  <div className="relative aspect-[3/4] w-full">
                    <Image
                      src="/slumart-ui/comic-cover.jpg"
                      alt="The Pet Bottle School in Onigbongbo comic cover"
                      fill
                      sizes="(max-width: 768px) 230px, 280px"
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* Right: Who We Are & 36-State PET Bottle Schools Mission */}
                <div className="space-y-3.5 text-sm leading-6 text-ink/85 sm:text-[15px]">
                  <p className="font-bold text-ink">
                    Founded in 2017 in Ijora Badia, Lagos and co-founded by 4× Guinness World Records pioneer{' '}
                    <span className="underline decoration-amber decoration-2">Adetunwase Adenle</span>, Slum Art Foundation
                    uses creative art, literacy, mentorship, and welfare to empower underserved children in slum communities across Nigeria.
                  </p>
                  <p>
                    Known globally for transformative youth art initiatives — from setting literacy and 3,130.55 m² collaborative painting records to honoring humanitarian journalism with 147 recycled portraits for CNN My Freedom Day — Slum Art turns creativity into real opportunity.
                  </p>
                  <div className="border-2 border-ink bg-white p-4">
                    <p className="text-xs font-black uppercase tracking-wider text-amber">Our Mission With This Campaign</p>
                    <p className="mt-1.5 font-semibold text-ink">
                      We are raising money through this collaborative comic movement to build{' '}
                      <strong className="font-black">36 sustainable PET-Bottle Schools across all 36 states in Nigeria</strong>,
                      converting discarded plastic bottles into resilient classrooms, free creative education, and daily meals for vulnerable children.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setReachedDocEnd(false);
                    setStep('document');
                  }}
                  className="btn btn-primary flex-1"
                >
                  Next →
                </button>
                <button
                  type="button"
                  onClick={() => setStep('intro')}
                  className="btn bg-white sm:w-auto"
                >
                  ← Back
                </button>
              </div>
            </div>
          ) : step === 'document' ? (
            <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden border-2 border-ink bg-canvas p-4 text-ink shadow-2xl sm:p-6">
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-ink/15 pb-3">
                <div>
                  <p className="eyebrow text-amber">Official Campaign Deck · Pages 1–7</p>
                  <h2 id="join-title" className="display mt-1 text-xl sm:text-3xl">
                    READ &amp; SCROLL TO THE LAST PAGE TO CONTINUE
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  className="h-11 w-11 shrink-0 border border-ink text-xl font-black hover:bg-black/5"
                  onClick={() => setOpen(false)}
                >
                  ×
                </button>
              </div>

              <div
                ref={docScrollRef}
                onScroll={handleDocScroll}
                className="mt-3 h-[52dvh] space-y-5 overflow-y-auto overscroll-contain border border-ink/20 bg-zinc-900 p-3 sm:mt-4 sm:h-[58dvh] sm:p-5"
              >
                {DECK_PAGES.map((pageNum) => (
                  <figure
                    key={pageNum}
                    ref={pageNum === DECK_PAGES[DECK_PAGES.length - 1] ? lastPageRef : undefined}
                    className="overflow-hidden rounded-lg border border-white/15 bg-white shadow-lg"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      <span>Largest Collaborative Comic Book</span>
                      <span>Page {pageNum} of {DECK_PAGES.length}</span>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/slumart-ui/deck/page-${pageNum}.jpg`}
                      alt={`Guinness World Records Comic Book Campaign Deck Page ${pageNum}`}
                      width={2048}
                      height={1536}
                      loading="eager"
                      className="block h-auto w-full bg-white"
                    />
                  </figure>
                ))}
              </div>

              <div className="mt-4 shrink-0">
                <p className={`mb-2.5 text-center text-xs font-bold uppercase tracking-wider ${reachedDocEnd ? 'text-emerald-700' : 'text-amber'}`}>
                  {reachedDocEnd
                    ? '✓ Reached last page (Page 7 of 7) — you can continue below'
                    : '↓ Scroll down to the last page (Page 7) to unlock I Understand'}
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={!reachedDocEnd}
                    onClick={() => setStep('form')}
                    className={`btn flex-1 ${reachedDocEnd ? 'btn-primary' : 'cursor-not-allowed border-zinc-300 bg-zinc-200 text-zinc-500'}`}
                  >
                    {reachedDocEnd ? 'I Understand · Continue to Join →' : 'Scroll to Last Page to Continue'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('about')}
                    className="btn bg-white sm:w-auto"
                  >
                    ← Back
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={submitRegistration} className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto border-2 border-ink bg-canvas p-4 sm:p-6 md:p-9">
              <div className="flex items-start justify-between gap-4 sm:gap-6">
                <div>
                  <p className="eyebrow text-amber">Join the Guinness World Record</p>
                  <h2 id="join-title" className="display mt-2 text-2xl sm:mt-3 sm:text-4xl md:text-5xl">YOUR ₦1,000 CAN HELP BUILD A SCHOOL.</h2>
                </div>
                <button type="button" aria-label="Close" className="h-11 w-11 shrink-0 border border-ink text-xl font-black" onClick={() => setOpen(false)} disabled={submitting}>×</button>
              </div>

              <p className="mt-4 max-w-xl text-sm leading-6 text-muted sm:mt-5 sm:text-base sm:leading-7">Support the 12-month movement with a minimum monthly donation of <strong className="text-ink">₦1,000</strong>. No account required — pay, join the waitlist, and get your referral link immediately.</p>

            <div className="mt-5 grid gap-4 sm:mt-6 md:grid-cols-2">
              <label className="text-sm font-bold">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required autoComplete="name" placeholder="Your full name" className="mt-2 h-12 w-full border border-ink bg-white px-3 text-base outline-none sm:text-sm" /></label>
              <label className="text-sm font-bold">Phone number<input value={phone} onChange={(event) => setPhone(event.target.value)} required autoComplete="tel" placeholder="+234..." className="mt-2 h-12 w-full border border-ink bg-white px-3 text-base outline-none sm:text-sm" /></label>
            </div>

            <label className="mt-4 block text-sm font-bold">Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" placeholder="you@example.com" className="mt-2 h-12 w-full border border-ink bg-white px-3 text-base outline-none sm:text-sm" /></label>

            <label className="mt-5 block text-sm font-bold sm:mt-6">Monthly contribution
              <div className="mt-2 flex h-14 border border-ink bg-white"><span className="grid w-14 place-items-center border-r border-ink font-black">₦</span><input aria-label="Monthly contribution" type="number" min="1000" step="500" value={monthlyAmount} onChange={(event) => setMonthlyAmount(event.target.value)} className="min-w-0 flex-1 px-4 text-base outline-none" /></div>
              <span className="mt-2 block text-xs font-normal text-muted">Minimum ₦1,000 per month · 12-month commitment</span>
            </label>

            <fieldset className="mt-6 sm:mt-7">
              <legend className="text-sm font-black">How should we deliver your comic?</legend>
              <div className="mt-3 grid gap-px border border-ink bg-ink md:grid-cols-2">
                <label className={`cursor-pointer p-4 sm:p-5 ${delivery === 'digital' ? 'bg-amber' : 'bg-white'}`}>
                  <input type="radio" name="delivery" value="digital" checked={delivery === 'digital'} onChange={() => setDelivery('digital')} className="mr-2" />
                  <strong>Digital comic</strong><span className="mt-2 block text-sm text-muted">Delivered securely by email</span>
                </label>
                <label className={`cursor-pointer p-4 sm:p-5 ${delivery === 'house' ? 'bg-amber' : 'bg-white'}`}>
                  <input type="radio" name="delivery" value="house" checked={delivery === 'house'} onChange={() => setDelivery('house')} className="mr-2" />
                  <strong>Comic at your house</strong><span className="mt-2 block text-sm text-muted">Delivered to your Nigerian address</span>
                </label>
              </div>
            </fieldset>

            {delivery === 'house' ? (
              <div className="mt-5 grid gap-4 sm:mt-6 md:grid-cols-2">
                <label className="text-sm font-bold md:col-span-2">House address<textarea value={houseAddress} onChange={(e) => setHouseAddress(e.target.value)} required rows={3} placeholder="Street, building, area" className="mt-2 w-full resize-none border border-ink bg-white p-3 text-base outline-none sm:text-sm" /></label>
                <label className="text-sm font-bold">City<input value={city} onChange={(e) => setCity(e.target.value)} required placeholder="Lagos" className="mt-2 h-12 w-full border border-ink bg-white px-3 text-base outline-none sm:text-sm" /></label>
                <label className="text-sm font-bold">State<select value={stateName} onChange={(e) => setStateName(e.target.value)} required className="mt-2 h-12 w-full border border-ink bg-white px-3 text-base sm:text-sm"><option value="">Select state</option><option>Lagos</option><option>Abuja (FCT)</option><option>Oyo</option><option>Rivers</option><option>Enugu</option></select></label>
              </div>
            ) : (
              <label className="mt-5 block text-sm font-bold sm:mt-6">Email for the digital comic<input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="you@example.com" className="mt-2 h-12 w-full border border-ink bg-white px-3 text-base outline-none sm:text-sm" /></label>
            )}

            {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}
            {redirecting && <p className="mt-4 text-center text-sm font-bold text-ink">Opening Paystack checkout…</p>}

            <button type="submit" className="btn btn-dark mt-7 w-full" disabled={submitting || redirecting}>
              {redirecting ? 'Opening Paystack…' : submitting ? 'Starting checkout…' : 'Continue to secure checkout'}
            </button>
            <p className="mt-3 text-center text-xs text-muted">No account needed · Refer 3 people &amp; stay an active volunteer for 1 year to unlock your Guinness World Record access.</p>
            </form>
          )}
        </div>
      )}
    </>
  );
}
