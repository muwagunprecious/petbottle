'use client';

import { useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import { OnboardingSteps } from '@/components/OnboardingSteps';
import { SpeakButton } from '@/components/SpeakButton';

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
  const [showRefInput, setShowRefInput] = useState(false);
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
        setError(json?.error || 'Could not start Paystack payment.');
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
      setError('Paystack payment link was not returned.');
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
      <main className="container py-10 md:py-14">
        <div className="mx-auto max-w-5xl">
          <OnboardingSteps currentStep={2} />

          <div className="grid overflow-hidden rounded-[8px] border border-[#e5e7eb] lg:grid-cols-12">
            {/* Photo visual left column */}
            <aside className="flex flex-col justify-between bg-[#111111] text-white lg:col-span-5">
              <div className="aspect-[16/11] w-full bg-black">
                <img
                  src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg"
                  alt="Slum Art Foundation movement"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-7 space-y-4">
                <h2 className="text-[24px] leading-[30px] font-bold text-white">
                  Donate ₦1,000/month or ₦12,000/year to build 36 schools.
                </h2>
                <p className="text-sm leading-6 text-white/80">
                  Right after donating, invite 3 friends to create our caring community.
                </p>
                <SpeakButton
                  text="Step 2. Choose 1,000 naira per month or 12,000 naira for 12 months, and tap the yellow Donate button. Right after donating, invite 3 friends to build 36 PET bottle schools across Nigeria."
                  label="Hear step 2"
                />
              </div>
            </aside>

            <div className="bg-white p-7 md:p-10 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-[28px] leading-[34px] font-bold text-[#111111]">
                  Donate to a Subscription
                </h1>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-xs underline text-[#525252] hover:text-[#111111]"
                >
                  Switch account
                </button>
              </div>
              <p className="mt-1 text-sm text-[#525252]">
                Donor: <strong className="text-[#111111]">{profile.fullName}</strong>
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPlan('monthly')}
                  className={`rounded-[8px] border p-5 text-left transition ${
                    plan === 'monthly'
                      ? 'border-[#F5A000] bg-[#111111] text-white'
                      : 'border-[#e5e7eb] bg-white text-[#111111]'
                  }`}
                >
                  <span className={`text-xs ${plan === 'monthly' ? 'text-[#F5A000]' : 'text-[#525252]'}`}>
                    Monthly Gift ✓
                  </span>
                  <p className="mt-1 text-[32px] font-bold">₦1,000</p>
                  <p className={`text-xs ${plan === 'monthly' ? 'text-white/75' : 'text-[#525252]'}`}>
                    Per month · Classroom support
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPlan('yearly')}
                  className={`rounded-[8px] border p-5 text-left transition ${
                    plan === 'yearly'
                      ? 'border-[#F5A000] bg-[#111111] text-white'
                      : 'border-[#e5e7eb] bg-white text-[#111111]'
                  }`}
                >
                  <span className={`text-xs ${plan === 'yearly' ? 'text-[#F5A000]' : 'text-[#525252]'}`}>
                    12-Month Commitment
                  </span>
                  <p className="mt-1 text-[32px] font-bold">₦12,000</p>
                  <p className={`text-xs ${plan === 'yearly' ? 'text-white/75' : 'text-[#525252]'}`}>
                    12 months · Full year of care
                  </p>
                </button>
              </div>

              {!showRefInput ? (
                <button
                  type="button"
                  onClick={() => setShowRefInput(true)}
                  className="mt-5 text-xs underline text-[#525252] hover:text-[#111111]"
                >
                  + Enter a friend&apos;s referral code (optional)
                </button>
              ) : (
                <div className="mt-5">
                  <label htmlFor="refCode" className="block text-xs text-[#525252]">
                    Friend&apos;s Referral Code
                  </label>
                  <input
                    id="refCode"
                    type="text"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    placeholder="ABCD1234"
                    className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[#e5e7eb] px-3 text-sm uppercase"
                  />
                </div>
              )}

              {error && (
                <div className="mt-5 rounded-[8px] border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </div>
              )}

              {/* Pre-payment Appreciation Banner for SlumFilms Access */}
              <div className="mt-6 rounded-[8px] border border-[#111111]/15 bg-[#FCFBF7] p-5">
                <p className="text-xs font-bold uppercase tracking-[0.04em] text-[#8B7D66]">
                  Appreciation · SlumFilms Access Included
                </p>
                <p className="mt-1.5 text-sm leading-6 text-[#111111]">
                  As part of our appreciation for your donation and invitation, we would be giving
                  you <strong>premium access to SlumFilms movies</strong>, where you can watch our
                  content once your membership is activated.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePaystack}
                disabled={loading}
                className="mt-7 inline-flex w-full min-h-[54px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-base font-bold text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
              >
                {loading ? 'Opening Paystack...' : `Donate ₦${amount.toLocaleString()} Now →`}
              </button>

              <p className="mt-3 text-center text-xs text-[#525252]">
                Safe Paystack payment (Card, Transfer, or USSD).
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
