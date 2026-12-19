'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import { JoinNoticeModal } from '@/components/JoinNoticeModal';
import { OnboardingSteps } from '@/components/OnboardingSteps';
import { SpeakButton } from '@/components/SpeakButton';

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const queryRef = (params.get('ref') || '').trim().toUpperCase();
  const alreadyConfirmed = params.get('confirmed') === '1';

  const [noticeOpen, setNoticeOpen] = useState(!alreadyConfirmed);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [referralCode, setReferralCode] = useState(queryRef);
  const [showExtra, setShowExtra] = useState(false);
  const [referrerBanner, setReferrerBanner] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!queryRef) return;
    setReferralCode(queryRef);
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
          setReferrerBanner(`Invited by ${res.referrerFirstName} · Code ${res.code} ready.`);
        }
      })
      .catch(() => undefined);
  }, [queryRef]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          country: 'Nigeria',
          password,
          referralCode: referralCode.trim().toUpperCase(),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error || 'Unable to create account.');
        return;
      }
      router.push(json?.redirectTo || '/checkout');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/login" primaryLabel="Login" />

      <JoinNoticeModal
        open={noticeOpen}
        onConfirm={() => setNoticeOpen(false)}
      />

      <main className="container py-10 md:py-14">
        <div className="mx-auto max-w-5xl">
          <OnboardingSteps currentStep={1} />

          <div className="grid overflow-hidden rounded-[8px] border border-[#e5e7eb] lg:grid-cols-12">
            {/* Photo visual left panel — max 2 crisp lines */}
            <div className="flex flex-col justify-between bg-[#111111] text-white lg:col-span-5">
              <div className="aspect-[16/11] w-full bg-black">
                <img
                  src="/slumart-ui/pet-school-kids.jpg"
                  alt="Students at Slum Art Foundation classroom"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-7 space-y-4">
                <h1 className="text-[28px] leading-[34px] font-bold text-white">
                  Stand with a child in 30 seconds.
                </h1>
                <p className="text-sm leading-6 text-white/80">
                  Enter your name, email, and an 8-letter or number PIN to donate ₦1,000/month or
                  ₦12,000/year.
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <SpeakButton
                    text="Step 1. Type your full name, your email address, and any 8 characters for your password. Then tap Next to donate 1,000 naira per month or 12,000 naira for the year."
                    label="Hear step 1"
                  />
                </div>
              </div>
            </div>

            <form onSubmit={onSubmit} className="bg-white p-7 md:p-10 text-[#111111] lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[25px] leading-[30px] font-medium">Create your account</h2>
                <Link href="/login" className="text-xs underline text-[#525252] hover:text-[#111111]">
                  Already a member? Login
                </Link>
              </div>

              {referrerBanner && (
                <div className="mt-4 rounded-[8px] border border-[#F5A000] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#111111]">
                  {referrerBanner}
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-[8px] border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-[#111111]">
                    1. Your Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g. Adaobi Okafor"
                    className="mt-1.5 min-h-[48px] w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 text-base outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#111111]">
                    2. Your Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[48px] w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 text-base outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-[#111111]">
                    3. Create Password (8+ characters or numbers)
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="password"
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="E.g. 12345678"
                      className="min-h-[48px] w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 text-base outline-none focus:border-[#111111]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="min-h-[48px] shrink-0 rounded-[6px] border border-[#e5e7eb] px-4 text-xs font-medium text-[#111111]"
                    >
                      {showPass ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {!showExtra ? (
                  <button
                    type="button"
                    onClick={() => setShowExtra(true)}
                    className="text-xs underline text-[#525252] hover:text-[#111111]"
                  >
                    + Add phone number or friend referral code (optional)
                  </button>
                ) : (
                  <div className="grid gap-3 pt-1 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="block text-xs text-[#525252]">
                        Phone Number
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234 800 000 0000"
                        className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[#e5e7eb] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="referralCode" className="block text-xs text-[#525252]">
                        Friend&apos;s Referral Code
                      </label>
                      <input
                        id="referralCode"
                        type="text"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                        placeholder="ABCD1234"
                        className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[#e5e7eb] px-3 text-sm uppercase"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-7 inline-flex w-full min-h-[52px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-base font-bold text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
              >
                {loading ? 'Saving account...' : 'Next: Donate ₦1,000 →'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <RegisterForm />
    </Suspense>
  );
}
