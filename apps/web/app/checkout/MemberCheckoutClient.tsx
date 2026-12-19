'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BrandNav } from '@/components/BrandNav';

interface MemberCheckoutClientProps {
  profile: {
    id: string;
    fullName: string;
    email: string;
  };
  initialPlan: 'monthly' | 'yearly';
}

export function MemberCheckoutClient({ profile, initialPlan }: MemberCheckoutClientProps) {
  const [plan, setPlan] = useState<'monthly' | 'yearly'>(initialPlan);
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const amount = plan === 'yearly' ? 12000 : 1000;

  async function handlePaystack() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/membership/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          referralCode: referralCode.trim().toUpperCase(),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error || 'Could not initialize Paystack checkout.');
        setLoading(false);
        return;
      }
      if (json?.alreadyPaid && json?.redirectTo) {
        window.location.href = json.redirectTo;
        return;
      }
      if (json?.authorizationUrl) {
        window.location.href = json.authorizationUrl;
        return;
      }
      setError('Paystack authorization URL was not returned.');
      setLoading(false);
    } catch {
      setError('Network error while connecting to Paystack.');
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  }

  return (
    <div className="min-h-screen bg-[#092C2F] text-white">
      <BrandNav
        loggedInEmail={profile.email}
        primaryHref="/referral"
        primaryLabel="Referral Progress"
      />
      <main className="container py-10 md:py-16">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-[#103F42] p-8 lg:col-span-7">
            <span className="inline-block rounded-full bg-[#09C9AC]/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#39E3C5]">
              Step 2 of 4 · Qualifying Payment
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold text-white">
              Activate Your Initial Membership
            </h1>
            <p className="mt-2 text-sm text-white/75">
              Signed in as <strong className="text-white">{profile.fullName}</strong> ({profile.email}).
              <button
                type="button"
                onClick={handleSignOut}
                className="ml-2 text-xs underline text-[#39E3C5] hover:text-white"
              >
                Switch account
              </button>
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPlan('monthly')}
                className={`rounded-2xl border p-5 text-left transition ${
                  plan === 'monthly'
                    ? 'border-[#09C9AC] bg-[#092C2F] ring-2 ring-[#09C9AC]/30'
                    : 'border-white/15 bg-[#092C2F]/50 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase text-[#39E3C5]">Initial Membership</span>
                  {plan === 'monthly' && (
                    <span className="rounded-full bg-[#09C9AC] px-2.5 py-0.5 text-[10px] font-bold text-[#092C2F]">
                      SELECTED
                    </span>
                  )}
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-white">₦1,000</p>
                <p className="mt-1 text-xs text-white/70">Qualifying initial membership payment</p>
              </button>

              <button
                type="button"
                onClick={() => setPlan('yearly')}
                className={`rounded-2xl border p-5 text-left transition ${
                  plan === 'yearly'
                    ? 'border-[#09C9AC] bg-[#092C2F] ring-2 ring-[#09C9AC]/30'
                    : 'border-white/15 bg-[#092C2F]/50 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase text-[#39E3C5]">Annual Support</span>
                  {plan === 'yearly' && (
                    <span className="rounded-full bg-[#09C9AC] px-2.5 py-0.5 text-[10px] font-bold text-[#092C2F]">
                      SELECTED
                    </span>
                  )}
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-white">₦12,000</p>
                <p className="mt-1 text-xs text-white/70">12-month upfront movement commitment</p>
              </button>
            </div>

            <div className="mt-6">
              <label htmlFor="refCode" className="block font-mono text-xs uppercase tracking-wider text-[#39E3C5]">
                Referral Code (Optional — if someone invited you)
              </label>
              <input
                id="refCode"
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="ABCD1234"
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#092C2F] px-4 py-3 font-mono text-sm uppercase text-white placeholder:text-white/35 outline-none focus:border-[#09C9AC]"
              />
            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-red-400/50 bg-red-950/60 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handlePaystack}
              disabled={loading}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#09C9AC] px-6 py-4 text-base font-bold text-[#092C2F] transition hover:bg-[#39E3C5] disabled:opacity-60"
            >
              {loading ? 'Connecting to Paystack...' : `Continue with Paystack · ₦${amount.toLocaleString()}`}
            </button>

            <p className="mt-4 text-center text-xs text-white/60">
              Secured by Paystack · Server-verified transaction before issuing your unique referral link.
            </p>
          </div>

          <aside className="rounded-2xl border border-[#103F42]/15 bg-[#F7F7F2] p-8 text-[#171B1B] lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#103F42]">
              Membership Unlock Rules
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#092C2F]">
              What happens after this payment?
            </h2>
            <ol className="mt-5 space-y-4 text-sm text-[#171B1B]/85">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#103F42] font-mono text-xs font-bold text-white">
                  1
                </span>
                <span>
                  Our server verifies your Paystack reference and issues your unique, permanent referral link.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#103F42] font-mono text-xs font-bold text-white">
                  2
                </span>
                <span>
                  Your status moves to <strong className="font-mono text-xs">PAID_PENDING_REFERRALS</strong> and
                  opens your referral portal.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#09C9AC] font-mono text-xs font-bold text-[#092C2F]">
                  3
                </span>
                <span>
                  Once three friends register via your link and complete their qualifying payment, your streaming
                  dashboard unlocks immediately.
                </span>
              </li>
            </ol>

            <div className="mt-6 rounded-xl border border-[#103F42]/15 bg-white p-4 text-xs text-[#5D6B6C]">
              Need details on refunds or qualifying referrals? Read our{' '}
              <Link href="/refund-policy" className="font-semibold text-[#103F42] underline">
                Refund Policy
              </Link>{' '}
              and{' '}
              <Link href="/referral-terms" className="font-semibold text-[#103F42] underline">
                Referral Terms
              </Link>
              .
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
