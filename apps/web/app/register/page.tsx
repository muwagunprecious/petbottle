'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const queryRef = (params.get('ref') || '').trim().toUpperCase();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState(queryRef);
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
          setReferrerBanner(
            `Invited by ${res.referrerFirstName} · Referral code ${res.code} verified and attached.`
          );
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
          country,
          password,
          referralCode: referralCode.trim().toUpperCase(),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error || 'Unable to register.');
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
      <main className="container py-12 md:py-16">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[8px] border border-[#e5e7eb] lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#111111] p-8 md:p-10 text-white lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-[#F5A000]">Paid membership · Step 1 of 4</p>
              <h1 className="mt-3 text-[31px] leading-[37px] font-medium text-white">
                Enter the Slum Art Foundation Movement.
              </h1>
              <p className="mt-4 text-sm leading-6 text-white/75">
                Register below, complete your qualifying ₦1,000 membership payment, then invite three
                friends to unlock full access to our African cinema, documentaries, and task centre.
              </p>

              <div className="mt-6 space-y-3 text-xs">
                <div className="rounded-[8px] border border-white/15 bg-[#171717] p-4">
                  <p className="font-medium text-[#F5A000]">Condition 01 · Qualifying payment</p>
                  <p className="mt-1 text-white/80">
                    Complete initial ₦1,000 membership checkout verified via Paystack.
                  </p>
                </div>
                <div className="rounded-[8px] border border-white/15 bg-[#171717] p-4">
                  <p className="font-medium text-[#F5A000]">Condition 02 · Three paid referrals</p>
                  <p className="mt-1 text-white/80">
                    Share your unique link; once three referrals complete their ₦1,000 payment, your
                    content dashboard activates automatically.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-8 text-xs text-white/60">
              By registering you agree to our{' '}
              <Link href="/terms" className="underline hover:text-[#F5A000]">
                Membership Terms
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="underline hover:text-[#F5A000]">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          <form onSubmit={onSubmit} className="bg-white p-8 md:p-10 text-[#111111] lg:col-span-7">
            <h2 className="text-[25px] leading-[30px] font-medium">Create your member account</h2>
            <p className="mt-1.5 text-sm text-[#525252]">
              Already registered?{' '}
              <Link href="/login" className="font-medium text-[#111111] underline underline-offset-4">
                Sign in here
              </Link>
            </p>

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

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="block text-sm text-[#111111]">
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Adaobi Okafor"
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="email" className="block text-sm text-[#111111]">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="adaobi@example.com"
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm text-[#111111]">
                  Phone (optional)
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="country" className="block text-sm text-[#111111]">
                  Country
                </label>
                <input
                  id="country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm text-[#111111]">
                  Password (min 8 chars)
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="referralCode" className="block text-sm text-[#111111]">
                  Referral code (optional)
                </label>
                <input
                  id="referralCode"
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="ABCD1234"
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm uppercase outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 inline-flex w-full min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
            >
              {loading ? 'Creating membership account...' : 'Continue to ₦1,000 checkout'}
            </button>
          </form>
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
