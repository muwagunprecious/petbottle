'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';

export type BillingPlan = 'monthly' | 'yearly';

export interface CheckoutPrefill {
  registrationId?: string;
  fullName?: string;
  email?: string;
  alreadyPaid?: boolean;
}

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

let paystackWarmed = false;
function warmPaystackConnection() {
  if (paystackWarmed || typeof document === 'undefined') return;
  paystackWarmed = true;
  for (const rel of ['dns-prefetch', 'preconnect'] as const) {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = 'https://checkout.paystack.com';
    document.head.appendChild(link);
  }
}

export function CheckoutClient({
  initialPlan = 'monthly',
  initialMonthlyAmount = 1000,
  prefill,
}: {
  initialPlan?: BillingPlan;
  initialMonthlyAmount?: number;
  prefill?: CheckoutPrefill;
}) {
  const [plan, setPlan] = useState<BillingPlan>(initialPlan);
  const [monthlyInput, setMonthlyInput] = useState<string>(String(Math.max(1000, initialMonthlyAmount)));
  const [agreed, setAgreed] = useState(true);

  // Used when someone opens /checkout directly without going through /join first
  const [registrationId, setRegistrationId] = useState<string>(prefill?.registrationId || '');
  const [supporterName, setSupporterName] = useState<string>(prefill?.fullName || '');
  const [supporterEmail, setSupporterEmail] = useState<string>(prefill?.email || '');
  const [supporterPhone, setSupporterPhone] = useState<string>('');
  const [alreadyPaid, setAlreadyPaid] = useState<boolean>(!!prefill?.alreadyPaid);

  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    warmPaystackConnection();

    if (!prefill?.registrationId) {
      try {
        const raw = sessionStorage.getItem('bb_pending_checkout');
        if (raw) {
          const saved = JSON.parse(raw) as {
            registrationId?: string;
            fullName?: string;
            email?: string;
            plan?: BillingPlan;
            monthlyAmount?: number;
          };
          if (saved.registrationId) setRegistrationId(saved.registrationId);
          if (saved.fullName) setSupporterName(saved.fullName);
          if (saved.email) setSupporterEmail(saved.email);
          if (saved.plan === 'yearly' || saved.plan === 'monthly') setPlan(saved.plan);
          if (saved.monthlyAmount && saved.monthlyAmount >= 1000) {
            setMonthlyInput(String(saved.monthlyAmount));
          }
        }
      } catch {
        // ignore storage errors
      }
    }
  }, [prefill?.registrationId]);

  const parsedMonthly = Number(monthlyInput);
  const monthlyNaira = Number.isFinite(parsedMonthly) && parsedMonthly >= 1000 ? Math.round(parsedMonthly) : 1000;
  const yearlyNaira = monthlyNaira * 12;
  const dueTodayNaira = plan === 'yearly' ? yearlyNaira : monthlyNaira;

  function selectPlan(nextPlan: BillingPlan) {
    setPlan(nextPlan);
    setError('');
  }

  async function handleContinueToPaystack(event?: FormEvent) {
    event?.preventDefault();
    if (submitting || redirecting) return;
    setError('');

    if (!Number.isFinite(parsedMonthly) || parsedMonthly < 1000) {
      return setError('The minimum monthly contribution is ₦1,000 (or ₦12,000 per year).');
    }
    if (!agreed) {
      return setError('Please confirm your participation terms before continuing.');
    }

    if (!registrationId) {
      if (supporterName.trim().length < 2) return setError('Enter your full name.');
      if (!supporterEmail.trim()) return setError('Enter your email address.');
    }

    setSubmitting(true);
    try {
      let authorizationUrl = '';

      if (registrationId && !alreadyPaid) {
        const res = await fetch('/api/payments/initialize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            registrationId,
            billingPlan: plan,
            monthlyAmount: monthlyNaira,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.authorizationUrl) {
          throw new Error(data?.error || 'Could not initialize Paystack checkout.');
        }
        authorizationUrl = data.authorizationUrl;
      } else {
        const res = await fetch('/api/registrations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: supporterName.trim(),
            email: supporterEmail.trim(),
            phone: supporterPhone.trim(),
            country: 'Nigeria',
            monthlyAmount: monthlyNaira,
            billingPlan: plan,
            deliveryType: 'digital',
            deliveryEmail: supporterEmail.trim(),
            termsAccepted: true,
            referredByCode: getStoredReferral(),
            startPayment: true,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.authorizationUrl) {
          throw new Error(data?.error || 'Could not initialize Paystack checkout.');
        }
        authorizationUrl = data.authorizationUrl;
      }

      setRedirecting(true);
      window.location.assign(authorizationUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not initialize Paystack checkout.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleContinueToPaystack} className="grid gap-px border border-ink bg-ink lg:grid-cols-[1fr_400px]">
      <section className="bg-canvas p-5 sm:p-8 md:p-12">
        <p className="eyebrow text-amber">Secure checkout</p>
        <h1 className="display mt-3 text-4xl sm:mt-4 sm:text-6xl">CONFIRM YOUR PARTICIPATION.</h1>

        {/* Registration summary or direct details */}
        {registrationId && !alreadyPaid ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-ink bg-white p-4 text-sm">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Registering as</p>
              <p className="mt-0.5 font-bold text-ink">
                {supporterName || 'Supporter'} {supporterEmail ? `· ${supporterEmail}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setRegistrationId('');
                setSupporterName('');
                setSupporterEmail('');
                try {
                  sessionStorage.removeItem('bb_pending_checkout');
                } catch {
                  // ignore
                }
              }}
              className="text-xs font-bold underline underline-offset-4 hover:text-amber"
            >
              Use another person
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4 border border-ink bg-white p-4 sm:p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber">
              {alreadyPaid ? 'Already confirmed — register another participant' : 'Your details'}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold uppercase tracking-wider">
                Full name
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={supporterName}
                  onChange={(e) => setSupporterName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 h-11 w-full border border-ink bg-canvas px-3 text-base font-normal outline-none focus:bg-white sm:text-sm"
                />
              </label>
              <label className="text-xs font-bold uppercase tracking-wider">
                Phone number
                <input
                  type="tel"
                  autoComplete="tel"
                  value={supporterPhone}
                  onChange={(e) => setSupporterPhone(e.target.value)}
                  placeholder="+234..."
                  className="mt-1.5 h-11 w-full border border-ink bg-canvas px-3 text-base font-normal outline-none focus:bg-white sm:text-sm"
                />
              </label>
            </div>
            <label className="block text-xs font-bold uppercase tracking-wider">
              Email address
              <input
                type="email"
                required
                autoComplete="email"
                value={supporterEmail}
                onChange={(e) => setSupporterEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full border border-ink bg-canvas px-3 text-base font-normal outline-none focus:bg-white sm:text-sm"
              />
            </label>
            {alreadyPaid && registrationId && (
              <p className="text-xs text-muted">
                Looking for your referral link?{' '}
                <Link href={`/referral?registration=${registrationId}`} className="font-bold text-ink underline">
                  View my referral status →
                </Link>
              </p>
            )}
          </div>
        )}

        {/* Choose Monthly (₦1,000/month) vs Yearly (₦12,000/year) */}
        <div className="mt-7">
          <p className="text-sm font-black">Choose your payment option</p>
          <div className="mt-3 grid gap-px border border-ink bg-ink sm:grid-cols-2">
            <button
              type="button"
              onClick={() => selectPlan('monthly')}
              className={`p-5 text-left transition-colors ${
                plan === 'monthly' ? 'bg-amber text-ink' : 'bg-white text-ink hover:bg-amber/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider">Monthly Plan</span>
                <span className={`grid h-5 w-5 place-items-center rounded-full border border-ink text-xs font-black ${plan === 'monthly' ? 'bg-ink text-white' : 'bg-white'}`}>
                  {plan === 'monthly' ? '✓' : ''}
                </span>
              </div>
              <p className="mt-2 text-2xl font-black">₦{monthlyNaira.toLocaleString('en-NG')} / month</p>
              <p className="mt-1 text-xs opacity-80">Pay ₦{monthlyNaira.toLocaleString('en-NG')} today for Month 1 of 12</p>
            </button>

            <button
              type="button"
              onClick={() => selectPlan('yearly')}
              className={`p-5 text-left transition-colors ${
                plan === 'yearly' ? 'bg-amber text-ink' : 'bg-white text-ink hover:bg-amber/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider">1-Year Upfront</span>
                <span className={`grid h-5 w-5 place-items-center rounded-full border border-ink text-xs font-black ${plan === 'yearly' ? 'bg-ink text-white' : 'bg-white'}`}>
                  {plan === 'yearly' ? '✓' : ''}
                </span>
              </div>
              <p className="mt-2 text-2xl font-black">₦{yearlyNaira.toLocaleString('en-NG')} / year</p>
              <p className="mt-1 text-xs opacity-80">Pay full 12 months today in one payment</p>
            </button>
          </div>
        </div>

        <div className="mt-7 space-y-5">
          <label className="block text-sm font-bold">
            Monthly base contribution (₦1,000 minimum)
            <div className="mt-2 flex h-14 border border-ink bg-white">
              <span className="grid w-14 place-items-center border-r border-ink font-black">₦</span>
              <input
                aria-label="Monthly base contribution"
                type="number"
                min="1000"
                step="500"
                value={monthlyInput}
                onChange={(e) => setMonthlyInput(e.target.value)}
                className="min-w-0 flex-1 px-4 text-base font-bold outline-none"
              />
            </div>
            <span className="mt-1.5 block text-xs font-normal text-muted">
              Equals ₦{monthlyNaira.toLocaleString('en-NG')}/month or ₦{yearlyNaira.toLocaleString('en-NG')}/year
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0"
            />
            <span>
              {plan === 'yearly'
                ? `I understand this pays ₦${yearlyNaira.toLocaleString('en-NG')} today for a full 12-month participation in the campaign.`
                : `I understand this starts a 12-month participation at ₦${monthlyNaira.toLocaleString('en-NG')} per month.`}
            </span>
          </label>
        </div>
      </section>

      <aside className="flex flex-col justify-between bg-amber p-5 sm:p-8">
        <div>
          <p className="eyebrow">Subscription summary</p>
          <dl className="mt-6 space-y-4 text-sm sm:mt-8">
            <div className="flex justify-between gap-4 border-b border-black/20 pb-4">
              <dt>Billing choice</dt>
              <dd className="font-black">
                {plan === 'yearly' ? 'Annual (Full Year)' : 'Monthly (12 months)'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-black/20 pb-4">
              <dt>Monthly equivalent</dt>
              <dd className="font-black">₦{monthlyNaira.toLocaleString('en-NG')} / mo</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-black/20 pb-4">
              <dt>12-month commitment</dt>
              <dd className="font-black">₦{yearlyNaira.toLocaleString('en-NG')}</dd>
            </div>
            <div className="flex justify-between gap-4 pt-2 text-lg">
              <dt className="font-bold">Due today</dt>
              <dd className="font-black">₦{dueTodayNaira.toLocaleString('en-NG')}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8">
          {error && <p role="alert" className="mb-3 rounded border border-red-800 bg-white/90 px-3 py-2 text-xs font-bold text-red-700">{error}</p>}
          {redirecting && <p className="mb-3 text-center text-xs font-black text-ink">Opening Paystack checkout…</p>}

          <button
            type="submit"
            disabled={submitting || redirecting}
            className="btn btn-dark w-full disabled:cursor-wait disabled:opacity-60"
          >
            {redirecting
              ? 'Redirecting to Paystack…'
              : submitting
                ? 'Initializing Paystack…'
                : `Continue to Paystack — ₦${dueTodayNaira.toLocaleString('en-NG')}`}
          </button>
          <p className="mt-4 text-xs leading-5">
            Payment is verified securely by the server. We never receive or store card details.
          </p>
        </div>
      </aside>
    </form>
  );
}
