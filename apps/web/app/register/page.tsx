'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';

declare global {
  interface Window {
    PaystackPop?: {
      new (): {
        resumeTransaction(
          accessCode: string,
          callbacks?: {
            onSuccess?: (tx: { reference?: string }) => void;
            onCancel?: () => void;
          }
        ): void;
      };
    };
  }
}

function loadPaystackInlineScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.PaystackPop) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-paystack-inline="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.PaystackPop)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v2/inline.js';
    script.async = true;
    script.setAttribute('data-paystack-inline', '1');
    script.onload = () => resolve(Boolean(window.PaystackPop));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function RegisterForm() {
  const params = useSearchParams();
  const queryRef = (params.get('ref') || '').trim().toUpperCase();
  const paidParam = params.get('paid') === '1';
  const callbackRef = (params.get('reference') || params.get('trxref') || '').trim();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [phone, setPhone] = useState('');

  const [agreeDonate, setAgreeDonate] = useState(false);
  const [agreeInvite, setAgreeInvite] = useState(false);
  const [agreeCampaign, setAgreeCampaign] = useState(false);
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly');

  const [referrerBanner, setReferrerBanner] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  // Post-payment success-only state
  const [paidSuccess, setPaidSuccess] = useState(paidParam);
  const [referralLink, setReferralLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const checkedCount = [agreeDonate, agreeInvite, agreeCampaign].filter(Boolean).length;

  async function finalizeSuccessState(refToVerify?: string) {
    let directCode: string | null = null;
    if (refToVerify) {
      try {
        const vRes = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference: refToVerify }),
        });
        const vJson = await vRes.json().catch(() => null);
        if (vJson?.referralCode) directCode = vJson.referralCode;
      } catch {
        // ignore
      }
    }

    try {
      const refRes = await fetch('/api/referrals/me', { cache: 'no-store' });
      const refJson = await refRes.json().catch(() => null);
      const code = refJson?.summary?.referralCode || directCode;
      const link =
        refJson?.summary?.referralLink ||
        (code && typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${code}` : null);
      setReferralLink(link);
    } catch {
      if (directCode && typeof window !== 'undefined') {
        setReferralLink(`${window.location.origin}/register?ref=${directCode}`);
      }
    }

    setLoading(false);
    setStatusNote('');
    setPaidSuccess(true);
  }

  // Handle hosted Paystack redirect returning to /register?paid=1&reference=...
  useEffect(() => {
    if (!paidParam) return;
    void finalizeSuccessState(callbackRef || undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paidParam, callbackRef]);

  useEffect(() => {
    if (!queryRef) return;
    const sidKey = 'bb_ref_sid';
    let sessionId = '';
    try {
      sessionId = localStorage.getItem(sidKey) || '';
      if (!sessionId) {
        sessionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(sidKey, sessionId);
      }
    } catch {
      sessionId = `${Date.now().toString(36)}`;
    }

    fetch('/api/referrals/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: queryRef, sessionId, source: 'register_link' }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.valid) {
          setReferrerBanner(`Invited by ${res.referrerFirstName} · Code ${res.code}`);
        }
      })
      .catch(() => undefined);
  }, [queryRef]);

  function handleGetStarted(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setStep(2);
  }

  function handlePasswordNext(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setStep(3);
  }

  function handlePledgeNext(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (checkedCount < 2) {
      setError('Please check at least 2 of the agreements above to continue.');
      return;
    }
    setStep(4);
  }

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (checkedCount < 2) {
      setError('Please check at least 2 of the agreements above before donating.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }

    setLoading(true);
    setStatusNote('Creating your supporter account...');

    try {
      const derivedNameBase = email.trim().split('@')[0]?.replace(/[._-]+/g, ' ').trim() || '';
      const fullName = derivedNameBase.length >= 2 ? derivedNameBase : 'Slum Art Supporter';

      const regRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email: email.trim(),
          password,
          phone: phone.trim(),
          country: 'Nigeria',
          referralCode: queryRef,
        }),
      });

      if (regRes.status === 409) {
        const loginRes = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        if (!loginRes.ok) {
          const lj = await loginRes.json().catch(() => null);
          throw new Error(
            lj?.error || 'Account already exists. Please use your correct password or log in.'
          );
        }
      } else if (!regRes.ok) {
        const rj = await regRes.json().catch(() => null);
        throw new Error(rj?.error || 'Unable to create account.');
      }

      setStatusNote('Opening Paystack payment...');
      const chkRes = await fetch('/api/membership/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          referralCode: queryRef,
        }),
      });
      const chkJson = await chkRes.json().catch(() => null);

      if (!chkRes.ok) {
        throw new Error(chkJson?.error || 'Unable to start Paystack payment.');
      }

      if (chkJson?.alreadyPaid) {
        await finalizeSuccessState();
        return;
      }

      const accessCode = chkJson?.accessCode as string | undefined;
      const authorizationUrl = chkJson?.authorizationUrl as string | undefined;
      const reference = chkJson?.reference as string | undefined;

      if (accessCode) {
        const loaded = await loadPaystackInlineScript();
        if (loaded && window.PaystackPop) {
          setLoading(false);
          setStatusNote('');
          const popup = new window.PaystackPop();
          popup.resumeTransaction(accessCode, {
            onSuccess: async (tx) => {
              const refToVerify = tx?.reference || reference;
              await finalizeSuccessState(refToVerify);
            },
            onCancel: () => {
              setError('Payment window was closed. Click Donate when ready to complete.');
            },
          });
          return;
        }
      }

      if (authorizationUrl) {
        window.location.assign(authorizationUrl);
        return;
      }

      throw new Error('Paystack checkout session could not be initialized.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setLoading(false);
      setStatusNote('');
    }
  }

  async function copyReferralLink() {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  }

  // Post-Payment: Clean Success Message ONLY + Referral Link + Enter SlumFilms button
  if (paidSuccess) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
        <BrandNav primaryHref="/slumfilms" primaryLabel="Enter SlumFilms" />

        <main className="container py-14 md:py-24">
          <div className="mx-auto max-w-lg rounded-2xl border-2 border-[#111111] bg-white p-8 sm:p-10 text-center shadow-[0_14px_40px_rgba(17,17,17,0.08)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF3C7] text-3xl font-black text-[#111111]">
              ✓
            </div>

            <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-black">
              Payment Successful!
            </h1>
            <p className="mt-2.5 text-base font-medium leading-relaxed text-[#1E293B]">
              Thank you for joining the movement to build 36 PET-bottle schools across Nigeria.
            </p>

            {/* Unique Referral Link */}
            <div className="mt-7 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left">
              <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                Your Referral Link
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={referralLink || 'Generating your referral link...'}
                  aria-label="Your unique referral link"
                  className="min-h-[42px] w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#111111] outline-none"
                />
                {referralLink && (
                  <button
                    type="button"
                    onClick={copyReferralLink}
                    className="min-h-[42px] shrink-0 rounded-lg bg-[#111111] px-4 text-xs font-bold text-white transition hover:bg-[#F5A000] hover:text-[#111111]"
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-7">
              <Link
                href="/slumfilms?welcome=1"
                className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-extrabold text-[#111111] transition hover:bg-[#E09200]"
              >
                Enter SlumFilms →
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      <BrandNav primaryHref="/login" primaryLabel="Login" />

      <main className="container py-4 md:py-14">
        <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_12px_36px_rgba(17,17,17,0.06)] lg:grid-cols-12">
          {/* Campaign Showcase (below form on mobile so form shows without scrolling) */}
          <div className="order-2 lg:order-1 flex flex-col justify-between bg-[#111111] text-white lg:col-span-5">
            <div className="aspect-[16/11] w-full bg-black">
              <img
                src="/slumart-ui/pet-glide/pet-1.jpg"
                alt="Slum Art sustainable PET bottle school"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="p-6 sm:p-7 space-y-3">
              <span className="inline-block rounded-full bg-[#F5A000]/20 border border-[#F5A000]/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F5A000]">
                Step {step} of 4
              </span>
              <h2 className="text-xl sm:text-2xl font-bold leading-tight text-white">
                Help build 36 PET bottle schools across Nigeria.
              </h2>
              <p className="text-sm leading-6 text-white/75">
                Every ₦1,000 commitment puts crayons, classrooms, and creative dignity into a child&apos;s hands — and opens SlumFilms cinema.
              </p>
            </div>
          </div>

          {/* Progressive 4-Step Form (first on mobile, zero scroll needed) */}
          <div className="order-1 lg:order-2 p-5 sm:p-10 lg:col-span-7 flex flex-col justify-center">
            {referrerBanner && (
              <div className="mb-5 rounded-xl border border-[#F5A000]/40 bg-[#FEF3C7]/40 px-4 py-2.5 text-xs font-semibold text-[#92400E]">
                {referrerBanner}
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            {/* STEP 1: Email + Get Started */}
            {step === 1 && (
              <form key="reg-step-1" onSubmit={handleGetStarted} className="space-y-4 sm:space-y-5">
                <div>
                  <h1 className="text-2xl sm:text-[1.85rem] font-bold tracking-[-0.02em] text-[#111111]">
                    Join the Movement
                  </h1>
                  <p className="mt-1.5 text-sm text-[#475569]">
                    Enter your email address to get started.
                  </p>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-[#111111]">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-2 min-h-[48px] w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-base text-[#111111] outline-none focus:border-[#111111]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full min-h-[50px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-bold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Get Started →
                </button>

                <p className="text-center text-xs text-[#64748B]">
                  Already joined?{' '}
                  <Link href="/login" className="font-semibold text-[#111111] underline">
                    Log in here
                  </Link>
                </p>
              </form>
            )}

            {/* STEP 2: Password + Next */}
            {step === 2 && (
              <form key="reg-step-2" onSubmit={handlePasswordNext} className="space-y-4 sm:space-y-5">
                <div>
                  <h1 className="text-2xl sm:text-[1.85rem] font-bold tracking-[-0.02em] text-[#111111]">
                    Create your password
                  </h1>
                  <p className="mt-1.5 text-sm text-[#475569]">
                    Account email: <strong className="text-[#111111]">{email}</strong>
                  </p>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-[#111111]">
                    Password (8+ characters)
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="password"
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="min-h-[48px] w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-base text-[#111111] outline-none focus:border-[#111111]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="min-h-[48px] shrink-0 rounded-xl border border-[#CBD5E1] px-4 text-xs font-semibold text-[#111111]"
                    >
                      {showPass ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep(1);
                    }}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-sm font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex flex-1 min-h-[50px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-bold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Next →
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: 2 Mandatory + 1 Optional Checkboxes + Next */}
            {step === 3 && (
              <form key="reg-step-3" onSubmit={handlePledgeNext} className="space-y-4">
                <div>
                  <h1 className="text-xl sm:text-[1.95rem] font-extrabold tracking-[-0.02em] text-black">
                    Confirm Your Pledge
                  </h1>
                  <p className="mt-1 text-sm sm:text-[15px] font-medium text-[#111111]">
                    Tick at least two agreements below (any one is optional).
                  </p>
                </div>

                <div className="space-y-2.5">
                  <label
                    className={`flex items-start gap-3 rounded-xl border-2 p-3 sm:p-3.5 text-sm sm:text-[15px] leading-snug font-semibold text-black cursor-pointer transition ${
                      agreeDonate
                        ? 'border-[#111111] bg-[#FFFBEB]'
                        : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={agreeDonate}
                      onChange={(e) => setAgreeDonate(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#F5A000]"
                    />
                    <span>
                      I agree to donate a sum of ₦1,000 per month for 12 months towards the building
                      of 36 PET bottle schools across Nigeria
                    </span>
                  </label>

                  <label
                    className={`flex items-start gap-3 rounded-xl border-2 p-3 sm:p-3.5 text-sm sm:text-[15px] leading-snug font-semibold text-black cursor-pointer transition ${
                      agreeInvite
                        ? 'border-[#111111] bg-[#FFFBEB]'
                        : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={agreeInvite}
                      onChange={(e) => setAgreeInvite(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#F5A000]"
                    />
                    <span>I agree to invite 3 friends to join the movement</span>
                  </label>

                  <label
                    className={`flex items-start gap-3 rounded-xl border-2 p-3 sm:p-3.5 text-sm sm:text-[15px] leading-snug font-semibold text-black cursor-pointer transition ${
                      agreeCampaign
                        ? 'border-[#111111] bg-[#FFFBEB]'
                        : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={agreeCampaign}
                      onChange={(e) => setAgreeCampaign(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#F5A000]"
                    />
                    <span>I agree to join the 6 months social media campaign</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPlan('monthly')}
                    className={`rounded-xl border-2 p-3 text-left text-xs sm:text-[15px] transition ${
                      plan === 'monthly'
                        ? 'border-[#F5A000] bg-[#111111] text-white'
                        : 'border-[#CBD5E1] bg-white text-black hover:border-[#111111]'
                    }`}
                  >
                    <span className="font-bold">₦1,000 / month</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlan('yearly')}
                    className={`rounded-xl border-2 p-3 text-left text-xs sm:text-[15px] transition ${
                      plan === 'yearly'
                        ? 'border-[#F5A000] bg-[#111111] text-white'
                        : 'border-[#CBD5E1] bg-white text-black hover:border-[#111111]'
                    }`}
                  >
                    <span className="font-bold">₦12,000 / 12 months</span>
                  </button>
                </div>

                <div className="rounded-xl border-2 border-[#F5A000]/60 bg-[#FFFDF5] px-3.5 py-2.5 text-xs sm:text-sm leading-5 font-medium text-black">
                  As part of our appreciation for your donation and invitation, we would be giving
                  you <strong className="font-extrabold text-black">premium access to SlumFilms movies</strong>,
                  where you can watch our content.
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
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
                    disabled={checkedCount < 2}
                    className="inline-flex flex-1 min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-extrabold text-black transition hover:bg-[#E09200] disabled:opacity-50"
                  >
                    Next →
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: Phone Number + Donate (Paystack) */}
            {step === 4 && (
              <form key="reg-step-4" onSubmit={handleDonate} className="space-y-4 sm:space-y-5">
                <div>
                  <h1 className="text-2xl sm:text-[1.95rem] font-extrabold tracking-[-0.02em] text-black">
                    Enter your phone number
                  </h1>
                  <p className="mt-1.5 text-sm sm:text-[15px] font-medium text-[#111111]">
                    Almost done — enter your phone number to complete your{' '}
                    <strong>₦{plan === 'yearly' ? '12,000' : '1,000'}</strong> donation with Paystack.
                  </p>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-bold text-[#111111]">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#CBD5E1] bg-white px-4 text-base text-[#111111] outline-none focus:border-[#111111]"
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep(3);
                    }}
                    disabled={loading}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border-2 border-[#CBD5E1] px-5 text-sm font-bold text-[#111111] hover:border-[#111111]"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex flex-1 min-h-[50px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-extrabold text-black transition hover:bg-[#E09200] disabled:opacity-50"
                  >
                    {loading
                      ? statusNote || 'Opening Paystack...'
                      : `Donate ₦${plan === 'yearly' ? '12,000' : '1,000'} →`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <RegisterForm />
    </Suspense>
  );
}
