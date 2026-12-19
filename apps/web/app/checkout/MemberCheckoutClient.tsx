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
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav
        loggedInEmail={profile.email}
        primaryHref="/referral"
        primaryLabel="Referral progress"
      />
      <main className="container py-12 md:py-16">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-12">
          <div className="rounded-[8px] border border-[#e5e7eb] bg-white p-8 lg:col-span-7">
            <p className="text-sm font-medium text-[#F5A000]">Step 2 of 4 · Qualifying payment</p>
            <h1 className="mt-2 text-[31px] leading-[37px] font-medium text-[#111111]">
              Activate your initial membership
            </h1>
            <p className="mt-2 text-sm text-[#525252]">
              Signed in as <strong className="text-[#111111]">{profile.fullName}</strong> ({profile.email}).{' '}
              <button
                type="button"
                onClick={handleSignOut}
                className="underline hover:text-[#F5A000]"
              >
                Switch account
              </button>
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPlan('monthly')}
                className={`rounded-[8px] border p-5 text-left transition ${
                  plan === 'monthly'
                    ? 'border-[#F5A000] bg-[#111111] text-white'
                    : 'border-[#e5e7eb] bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={plan === 'monthly' ? 'text-[#F5A000]' : 'text-[#525252]'}>
                    Initial membership
                  </span>
                  {plan === 'monthly' && (
                    <span className="rounded-[4px] bg-[#F5A000] px-2 py-0.5 font-medium text-[#111111]">
                      Selected
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[31px] leading-[37px] font-bold">₦1,000</p>
                <p className={`mt-1 text-xs ${plan === 'monthly' ? 'text-white/75' : 'text-[#525252]'}`}>
                  Qualifying initial membership fee
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPlan('yearly')}
                className={`rounded-[8px] border p-5 text-left transition ${
                  plan === 'yearly'
                    ? 'border-[#F5A000] bg-[#111111] text-white'
                    : 'border-[#e5e7eb] bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className={plan === 'yearly' ? 'text-[#F5A000]' : 'text-[#525252]'}>
                    Annual backing
                  </span>
                  {plan === 'yearly' && (
                    <span className="rounded-[4px] bg-[#F5A000] px-2 py-0.5 font-medium text-[#111111]">
                      Selected
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[31px] leading-[37px] font-bold">₦12,000</p>
                <p className={`mt-1 text-xs ${plan === 'yearly' ? 'text-white/75' : 'text-[#525252]'}`}>
                  12-month movement commitment
                </p>
              </button>
            </div>

            <div className="mt-6">
              <label htmlFor="refCode" className="block text-sm text-[#111111]">
                Referral code (optional — if someone invited you)
              </label>
              <input
                id="refCode"
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="ABCD1234"
                className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm uppercase text-[#111111] outline-none focus:border-[#111111]"
              />
            </div>

            {error && (
              <div className="mt-5 rounded-[8px] border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handlePaystack}
              disabled={loading}
              className="mt-7 inline-flex w-full min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
            >
              {loading ? 'Connecting to Paystack...' : `Continue with Paystack · ₦${amount.toLocaleString()}`}
            </button>

            <p className="mt-4 text-center text-xs text-[#525252]">
              Secured by Paystack · Server-verified before issuing your referral link.
            </p>
          </div>

          <aside className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-8 text-[#111111] lg:col-span-5">
            <p className="text-xs font-medium text-[#F5A000]">Membership unlock rules</p>
            <h2 className="mt-2 text-[25px] leading-[30px] font-medium text-[#111111]">
              What happens after this payment?
            </h2>
            <ol className="mt-5 space-y-4 text-sm leading-6 text-[#525252]">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[#111111] text-xs font-medium text-white">
                  1
                </span>
                <span>
                  Our backend verifies your Paystack reference and generates your permanent referral link.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[#111111] text-xs font-medium text-white">
                  2
                </span>
                <span>
                  Your status moves to <strong className="text-[#111111]">PAID_PENDING_REFERRALS</strong> and opens your referral portal.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[#F5A000] text-xs font-medium text-[#111111]">
                  3
                </span>
                <span>
                  Once three referrals complete their qualifying payment, your streaming dashboard unlocks automatically.
                </span>
              </li>
            </ol>

            <div className="mt-6 rounded-[8px] border border-[#e5e7eb] bg-white p-4 text-xs text-[#525252]">
              Review our{' '}
              <Link href="/refund-policy" className="underline text-[#111111]">
                Refund Policy
              </Link>{' '}
              and{' '}
              <Link href="/referral-terms" className="underline text-[#111111]">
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
