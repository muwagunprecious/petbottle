'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import { MovementProgressBar } from '@/components/MovementProgressBar';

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
  const [verifiedReferrals, setVerifiedReferrals] = useState(0);
  const [isActivated, setIsActivated] = useState(false);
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
      const summary = refJson?.summary;
      const code = summary?.referralCode || directCode;
      const link =
        summary?.referralLink ||
        (code && typeof window !== 'undefined' ? `${window.location.origin}/register?ref=${code}` : null);
      setReferralLink(link);
      setVerifiedReferrals(typeof summary?.verifiedCount === 'number' ? summary.verifiedCount : 0);
      setIsActivated(Boolean(summary?.isActivated));
    } catch {
      if (directCode && typeof window !== 'undefined') {
        setReferralLink(`${window.location.origin}/register?ref=${directCode}`);
      }
    }

    setLoading(false);
    setStatusNote('');
    setPaidSuccess(true);
  }

  // Poll referral status on post-payment screen so Enter SlumFilms unlocks live once 3 friends pay
  useEffect(() => {
    if (!paidSuccess || isActivated) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch('/api/referrals/me', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json().catch(() => null);
        if (json?.summary) {
          setVerifiedReferrals(json.summary.verifiedCount ?? 0);
          setIsActivated(Boolean(json.summary.isActivated));
          if (json.summary.referralLink) setReferralLink(json.summary.referralLink);
        }
      } catch {
        // ignore transient poll error
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [paidSuccess, isActivated]);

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
    if (checkedCount < 3) {
      setError('Please tick all three agreements above to continue.');
      return;
    }
    setStep(4);
  }

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (checkedCount < 3) {
      setError('Please tick all three agreements above before donating.');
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

  // Post-Payment: Success Message + Referral Link + 3-Paid-Referral Gate before entering SlumFilms
  if (paidSuccess) {
    const refPct = Math.min(100, Math.round((verifiedReferrals / 3) * 100));
    const waShareUrl = referralLink
      ? `https://wa.me/?text=${encodeURIComponent(
          `Join me in the Slum Art Foundation Guinness World Records movement to build 36 PET-bottle schools across Nigeria! Register & donate ₦1,000 using my link: ${referralLink}`
        )}`
      : null;

    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
        <BrandNav
          primaryHref={isActivated ? '/slumfilms' : '/referral'}
          primaryLabel={isActivated ? 'Enter SlumFilms' : `${verifiedReferrals}/3 Paid`}
        />

        <main className="container py-6 md:py-14">
          <div className="mb-5">
            <MovementProgressBar
              currentStage="referral"
              percent={isActivated ? 100 : verifiedReferrals === 2 ? 97 : verifiedReferrals === 1 ? 95 : 92}
              stepLabel={
                isActivated
                  ? 'Unlocked · 3 of 3 Paid Referrals Completed'
                  : `Referral Step · ${verifiedReferrals} of 3 Friends Paid`
              }
              compact
            />
          </div>

          <div className="mx-auto max-w-lg rounded-2xl border-2 border-[#111111] bg-white p-6 sm:p-10 text-center shadow-[0_14px_40px_rgba(17,17,17,0.08)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF3C7] text-3xl font-black text-[#111111]">
              ✓
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-black">
              Payment Successful!
            </h1>
            <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-[#1E293B]">
              {isActivated
                ? 'All 3 referrals have paid! Your SlumFilms cinema access is now open.'
                : 'Share your link below — SlumFilms unlocks as soon as 3 friends register with your link and complete their payment.'}
            </p>

            {/* 3-Referral Unlock Progress */}
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#FFFDF5] p-4 text-left">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#111111]">
                <span>SlumFilms Unlock Progress</span>
                <span className="text-[#92400E]">{verifiedReferrals} of 3 paid referrals ({refPct}%)</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#F5A000] transition-all duration-500"
                  style={{ width: `${refPct}%` }}
                />
              </div>
            </div>

            {/* Step 2 Referral Code & Link */}
            <div className="mt-4 rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 text-left">
              <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                Step 2 · Invite 3 Friends via Referral Code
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
              {waShareUrl && (
                <a
                  href={waShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#16A34A] px-4 text-sm font-bold text-white transition hover:bg-[#15803D]"
                >
                  Invite Friends on WhatsApp ↗
                </a>
              )}
            </div>

            <div className="mt-6 space-y-3">
              {isActivated ? (
                <Link
                  href="/slumfilms?welcome=1"
                  className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Enter SlumFilms →
                </Link>
              ) : (
                <>
                  <Link
                    href="/referral"
                    className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Track My 3 Referrals →
                  </Link>
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="inline-flex min-h-[46px] w-full cursor-not-allowed items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-5 text-sm font-bold text-[#64748B]"
                  >
                    SlumFilms Locked ({verifiedReferrals}/3 Paid Referrals)
                  </button>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const registerStepMeta: Record<1 | 2 | 3 | 4, { label: string; percent: number }> = {
    1: { label: 'Step 1 of 4 · Your Email', percent: 58 },
    2: { label: 'Step 2 of 4 · Create Password', percent: 68 },
    3: { label: 'Step 3 of 4 · Confirm Pledge', percent: 78 },
    4: { label: 'Step 4 of 4 · Complete Donation', percent: 88 },
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      <BrandNav primaryHref="/login" primaryLabel="Login" />

      <main className="container py-3 sm:py-6">
        <div className="mb-3 sm:mb-4">
          <MovementProgressBar
            currentStage="register"
            percent={registerStepMeta[step].percent}
            stepLabel={registerStepMeta[step].label}
            compact
          />
        </div>

        <div className="mx-auto max-w-lg overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_12px_36px_rgba(17,17,17,0.06)]">
          {/* Clean Aligned Single-Column Form (No Scrolling Needed) */}
          <div className="p-5 sm:p-8 flex flex-col justify-center">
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

            {/* STEP 3: All 3 Checkboxes Mandatory + Next */}
            {step === 3 && (
              <form key="reg-step-3" onSubmit={handlePledgeNext} className="space-y-4">
                <div>
                  <h1 className="text-xl sm:text-[1.95rem] font-extrabold tracking-[-0.02em] text-black">
                    Confirm Your Pledge
                  </h1>
                  <p className="mt-1 text-sm sm:text-[15px] font-medium text-[#111111]">
                    Tick all three agreements below to continue.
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
                    disabled={checkedCount < 3}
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
