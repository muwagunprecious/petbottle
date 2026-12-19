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
    <div className="min-h-screen bg-[#092C2F] text-white">
      <BrandNav primaryHref="/login" primaryLabel="Member Login" />
      <main className="container py-10 md:py-16">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-[#103F42] lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#092C2F] p-8 md:p-10 lg:col-span-5">
            <div>
              <span className="inline-block rounded-full bg-[#09C9AC]/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#39E3C5]">
                Paid Membership · Step 1 of 4
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-white">
                Enter the Slum Art Foundation Movement.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Register below, complete your qualifying ₦1,000 membership payment, then invite three
                friends to unlock full access to our African cinema, documentaries, and task centre.
              </p>

              <div className="mt-6 space-y-3 text-xs">
                <div className="rounded-xl border border-white/10 bg-[#103F42]/70 p-3.5">
                  <p className="font-mono uppercase text-[#39E3C5]">Condition 01 · Qualifying Payment</p>
                  <p className="mt-1 text-white/80">
                    Complete initial ₦1,000 membership checkout verified via Paystack.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#103F42]/70 p-3.5">
                  <p className="font-mono uppercase text-[#39E3C5]">Condition 02 · Three Paid Referrals</p>
                  <p className="mt-1 text-white/80">
                    Share your unique link; once three referrals complete their ₦1,000 payment, your
                    content dashboard activates automatically.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-8 text-xs text-white/60">
              By registering you agree to our{' '}
              <Link href="/terms" className="underline hover:text-[#39E3C5]">
                Membership Terms
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="underline hover:text-[#39E3C5]">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          <form onSubmit={onSubmit} className="p-8 md:p-10 lg:col-span-7 bg-[#F7F7F2] text-[#171B1B]">
            <h2 className="font-display text-2xl font-bold">Create your member account</h2>
            <p className="mt-1 text-sm text-[#5D6B6C]">
              Already registered?{' '}
              <Link href="/login" className="font-semibold text-[#103F42] underline underline-offset-4">
                Sign in here
              </Link>
            </p>

            {referrerBanner && (
              <div className="mt-4 rounded-xl border border-[#09C9AC] bg-[#09C9AC]/15 px-4 py-3 text-sm font-medium text-[#092C2F]">
                {referrerBanner}
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Adaobi Okafor"
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="adaobi@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
                  Phone (Optional)
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>

              <div>
                <label htmlFor="country" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
                  Country
                </label>
                <input
                  id="country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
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
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>

              <div>
                <label htmlFor="referralCode" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
                  Referral Code (Optional)
                </label>
                <input
                  id="referralCode"
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="ABCD1234"
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 font-mono text-sm uppercase outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full rounded-xl bg-[#09C9AC] px-6 py-3.5 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5] disabled:opacity-60"
            >
              {loading ? 'Creating Membership Account...' : 'Continue to ₦1,000 Checkout'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#092C2F]" />}>
      <RegisterForm />
    </Suspense>
  );
}
