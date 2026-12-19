'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { SlumArtLogo } from '@/components/slumart/SlumArtLogo';

const pages = [
  { number: 1, image: '/join-pages/page-1.png', alt: 'Largest collaborative comic book campaign cover' },
  { number: 2, image: '/join-pages/page-2.png', alt: 'Meet Adetunwase Adenle, artist and educator' },
  { number: 4, image: '/join-pages/page-4.png', alt: 'Why the campaign is building sustainable PET bottle schools' },
  { number: 5, image: '/join-pages/page-5.png', alt: 'The collaborative comic book and school project' },
  { number: 6, image: '/join-pages/page-6.png', alt: 'Why you should join the movement' },
];

function getStoredReferral(): string | undefined {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('ref');
    if (fromUrl && /^[A-Za-z0-9]{6,12}$/.test(fromUrl)) {
      localStorage.setItem('bb_ref', fromUrl.toUpperCase());
    }
    return localStorage.getItem('bb_ref') || undefined;
  } catch {
    return undefined;
  }
}

export function JoinMovementJourney() {
  const [pageIndex, setPageIndex] = useState(0);
  const [showChoice, setShowChoice] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [billingPlan, setBillingPlan] = useState<'monthly' | 'yearly'>('monthly');
  const [monthlyAmount, setMonthlyAmount] = useState('1000');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const page = pages[pageIndex]!;

  const parsedMonthly = Number(monthlyAmount);
  const effectiveMonthly = Number.isFinite(parsedMonthly) && parsedMonthly >= 1000 ? Math.round(parsedMonthly) : 1000;
  const chargeToday = billingPlan === 'yearly' ? effectiveMonthly * 12 : effectiveMonthly;

  function goBack() {
    if (showForm) {
      setShowForm(false);
      setShowIntro(true);
    } else if (showIntro) {
      setShowIntro(false);
      setShowChoice(true);
    } else if (showChoice) {
      setShowChoice(false);
    } else {
      setPageIndex((index) => Math.max(0, index - 1));
    }
  }

  function goNext() {
    if (pageIndex === pages.length - 1) {
      setShowChoice(true);
      return;
    }
    setPageIndex((index) => Math.min(pages.length - 1, index + 1));
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError('');
    if (fullName.trim().length < 2) return setError('Enter your full name.');
    if (!phone.trim()) return setError('Enter your phone number.');
    if (!email.trim()) return setError('Enter a valid email address.');
    if (!Number.isFinite(parsedMonthly) || parsedMonthly < 1000) {
      return setError('The minimum monthly contribution is ₦1,000 (or ₦12,000 for 1 year).');
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: 'Nigeria',
          monthlyAmount: effectiveMonthly,
          billingPlan,
          deliveryType: 'digital',
          deliveryEmail: email.trim(),
          termsAccepted: true,
          referredByCode: getStoredReferral(),
          startPayment: false,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.registration?.id) {
        throw new Error(payload?.error || 'Registration could not be completed.');
      }

      const regId = String(payload.registration.id);
      try {
        sessionStorage.setItem(
          'bb_pending_checkout',
          JSON.stringify({
            registrationId: regId,
            fullName: fullName.trim(),
            email: email.trim(),
            plan: billingPlan,
            monthlyAmount: effectiveMonthly,
          }),
        );
      } catch {
        // ignore storage restrictions
      }

      router.push(`/checkout?registration=${encodeURIComponent(regId)}&plan=${billingPlan}&amount=${effectiveMonthly}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Registration could not be completed.');
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0C0E14] text-white">
      <header className="border-b border-white/15 bg-[#111216]">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Slum Art home"><SlumArtLogo dark size="md" /></Link>
          <Link href="/" className="text-xs font-bold uppercase tracking-[0.14em] text-white/75 transition hover:text-[#F5A000]">Back to home</Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-7 sm:px-8 sm:pt-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/20 pb-5">
          <div>
            <p className="eyebrow text-[#F5A000]"></p>
            <h1 className="display mt-2 text-3xl sm:text-4xl"></h1>
          </div>
          {!showChoice && !showIntro && !showForm && <p className="text-sm font-bold text-white/65">PAGE {String(pageIndex + 1).padStart(2, '0')} <span className="px-2 text-[#F5A000]">/</span> 05 <span className="ml-2 text-white/45">· DOCUMENT PAGE {page.number}</span></p>}
        </div>

        {!showChoice && !showIntro && !showForm && (
          <>
            <div className="relative mx-auto h-[min(68vh,820px)] min-h-[340px] w-full overflow-hidden bg-[#F4F2EC] sm:min-h-[520px]">
              <Image src={page.image} alt={page.alt} fill priority sizes="(max-width: 1280px) 100vw, 1280px" className="object-contain" />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-5">
              <button type="button" onClick={goBack} disabled={pageIndex === 0} className="min-h-12 border border-white/35 px-4 text-sm font-bold transition hover:border-[#F5A000] hover:text-[#F5A000] disabled:cursor-not-allowed disabled:opacity-35 sm:px-5">← Previous</button>
              <div className="flex gap-1.5 sm:gap-2" aria-label={`Document page ${pageIndex + 1} of ${pages.length}`}>
                {pages.map((item, index) => <span key={item.number} className={`h-1.5 w-5 sm:w-7 ${index === pageIndex ? 'bg-[#F5A000]' : 'bg-white/25'}`} />)}
              </div>
              <button type="button" onClick={goNext} className="min-h-12 bg-[#F5A000] px-5 text-sm font-black text-[#111216] transition hover:bg-white sm:px-6">{pageIndex === pages.length - 1 ? 'Continue' : 'Next →'}</button>
            </div>
          </>
        )}

        {showChoice && !showIntro && !showForm && (
          <section className="mx-auto flex min-h-[65vh] max-w-4xl flex-col items-center justify-center py-12 text-center sm:py-16">
            <p className="eyebrow text-[#F5A000]">Your voice matters</p>
            <h2 className="display mt-5 text-4xl leading-[0.95] sm:text-7xl">DO YOU WANT TO JOIN THE IMPACT?</h2>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">We cannot do this alone. Your voice and action can help build a brighter future for the next generation.</p>
            <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => { setShowChoice(false); setShowIntro(true); }} className="min-h-14 flex-1 bg-[#F5A000] px-8 font-black text-[#111216] transition hover:bg-white">Yes, I want to join</button>
              <Link href="/" className="inline-flex min-h-14 flex-1 items-center justify-center border border-white/45 px-8 font-bold transition hover:border-white hover:bg-white hover:text-[#111216]">No, take me home</Link>
            </div>
            <button type="button" onClick={goBack} className="mt-6 text-sm font-bold text-white/55 underline underline-offset-4 hover:text-[#F5A000]">Back to page 6</button>
          </section>
        )}

        {showIntro && !showForm && (
          <section className="mx-auto flex min-h-[65vh] max-w-4xl flex-col items-center justify-center py-12 text-center sm:py-16">
            <button type="button" onClick={goBack} className="mb-10 self-start text-sm font-bold text-white/65 underline underline-offset-4 hover:text-[#F5A000]">← Back to the impact question</button>
            <p className="eyebrow text-[#F5A000]">Be part of the movement</p>
            <h2 className="display mt-5 text-4xl leading-[0.95] sm:text-7xl">YOUR <span className="text-[#F5A000]">₦1,000</span> CAN BUILD A SCHOOL.</h2>
            <p className="mt-6 max-w-3xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">Subscribe/ Donate to the Slum Art web comic/ TV series and invite three friends to help build 36 PET-bottle schools, across Nigeria.</p>
            <button type="button" onClick={() => { setShowIntro(false); setShowForm(true); }} className="mt-10 min-h-14 bg-[#F5A000] px-9 font-black text-[#111216] transition hover:bg-white">Continue to registration</button>
          </section>
        )}

        {showForm && (
          <section className="mx-auto max-w-4xl py-8 sm:py-14">
            <button type="button" onClick={goBack} className="mb-8 text-sm font-bold text-white/65 underline underline-offset-4 hover:text-[#F5A000]">← Back to the movement details</button>
            <div className="mb-8 max-w-2xl">
              <p className="eyebrow text-[#F5A000]">Your next step</p>
              <h2 className="display mt-3 text-4xl leading-[0.95] sm:text-6xl">COMPLETE YOUR REGISTRATION.</h2>
            </div>
            <form onSubmit={submitRegistration} className="border-t border-white/25 pt-7">
              <div className="grid gap-5 md:grid-cols-2">
                <label className="text-sm font-bold">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required minLength={2} placeholder="Your full name" className="mt-2 h-12 w-full border border-white/25 bg-white px-3 text-base text-[#111216] outline-none focus:border-[#F5A000] sm:text-sm" /></label>
                <label className="text-sm font-bold">Phone number<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required placeholder="+234..." className="mt-2 h-12 w-full border border-white/25 bg-white px-3 text-base text-[#111216] outline-none focus:border-[#F5A000] sm:text-sm" /></label>
              </div>
              <label className="mt-5 block text-sm font-bold">Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" className="mt-2 h-12 w-full border border-white/25 bg-white px-3 text-base text-[#111216] outline-none focus:border-[#F5A000] sm:text-sm" /></label>

              {/* Billing plan selection: ₦1,000/month OR ₦12,000/year */}
              <div className="mt-6">
                <p className="text-sm font-black">Choose how you want to pay</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setBillingPlan('monthly')}
                    className={`border p-4 text-left transition ${
                      billingPlan === 'monthly'
                        ? 'border-[#F5A000] bg-[#F5A000] text-[#111216]'
                        : 'border-white/25 bg-white/5 text-white hover:border-[#F5A000]'
                    }`}
                  >
                    <p className="text-xs font-black uppercase tracking-wider">Monthly Plan</p>
                    <p className="mt-1 text-2xl font-black">₦{effectiveMonthly.toLocaleString('en-NG')} / month</p>
                    <p className="mt-1 text-xs opacity-80">Pay ₦{effectiveMonthly.toLocaleString('en-NG')} per month for 12 months</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingPlan('yearly')}
                    className={`border p-4 text-left transition ${
                      billingPlan === 'yearly'
                        ? 'border-[#F5A000] bg-[#F5A000] text-[#111216]'
                        : 'border-white/25 bg-white/5 text-white hover:border-[#F5A000]'
                    }`}
                  >
                    <p className="text-xs font-black uppercase tracking-wider">Full Year Payment</p>
                    <p className="mt-1 text-2xl font-black">₦{(effectiveMonthly * 12).toLocaleString('en-NG')} / year</p>
                    <p className="mt-1 text-xs opacity-80">Pay ₦{(effectiveMonthly * 12).toLocaleString('en-NG')} once for the whole year</p>
                  </button>
                </div>
              </div>

              <label className="mt-5 block text-sm font-bold">
                Monthly base amount (minimum ₦1,000)
                <span className="mt-2 flex h-14 border border-white/25 bg-white text-[#111216]">
                  <span className="grid w-14 place-items-center border-r border-black/15 font-black">₦</span>
                  <input
                    aria-label="Monthly contribution"
                    type="number"
                    min="1000"
                    step="500"
                    value={monthlyAmount}
                    onChange={(event) => setMonthlyAmount(event.target.value)}
                    required
                    className="min-w-0 flex-1 px-4 text-base outline-none"
                  />
                </span>
                <span className="mt-2 block text-xs font-normal text-white/60">
                  {billingPlan === 'yearly'
                    ? `Total due at checkout: ₦${chargeToday.toLocaleString('en-NG')} (Full 1-year upfront)`
                    : `Total due today: ₦${chargeToday.toLocaleString('en-NG')} per month · 12-month commitment`}
                </span>
              </label>

              <fieldset className="mt-7">
                <legend className="text-sm font-black">Comic delivery</legend>
                <div className="mt-3 flex items-start gap-3 bg-[#F5A000] p-5 text-[#111216]">
                  <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center border border-[#111216] font-black">✓</span>
                  <span><strong>Digital comic</strong><span className="mt-1 block text-sm text-black/65">Delivered securely by email</span></span>
                </div>
              </fieldset>
              {error && <p role="alert" className="mt-5 text-sm text-[#FF9D8F]">{error}</p>}
              <button type="submit" className="mt-7 min-h-14 w-full bg-[#F5A000] px-6 font-black text-[#111216] transition hover:bg-white disabled:cursor-wait disabled:opacity-60" disabled={submitting}>
                {submitting ? 'Saving registration...' : `Continue to secure checkout — ₦${chargeToday.toLocaleString('en-NG')}`}
              </button>
              <p className="mt-3 text-center text-xs text-white/55">The comic delivery becomes eligible after 12 confirmed monthly payments (or full 1-year payment).</p>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
