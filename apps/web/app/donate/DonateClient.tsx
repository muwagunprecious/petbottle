'use client';

import { useEffect, useState, type FormEvent } from 'react';
import QRCode from 'qrcode';
import { SpeakButton } from '@/components/SpeakButton';

const PRESET_AMOUNTS = [1000, 2500, 5000, 10000, 25000, 50000];

export function DonateClient({
  initialQrDataUrl,
  defaultUrl,
}: {
  initialQrDataUrl: string;
  defaultUrl: string;
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [amount, setAmount] = useState('5000');
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState('');

  const [formUrl, setFormUrl] = useState(defaultUrl);
  const [qrDataUrl, setQrDataUrl] = useState(initialQrDataUrl);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const queryAmount = Number(new URLSearchParams(window.location.search).get('amount'));
    if (Number.isFinite(queryAmount) && queryAmount >= 100) {
      setAmount(String(Math.round(queryAmount)));
    }

    for (const rel of ['dns-prefetch', 'preconnect'] as const) {
      const link = document.createElement('link');
      link.rel = rel;
      link.href = 'https://checkout.paystack.com';
      document.head.appendChild(link);
    }

    const liveUrl = `${window.location.origin}/donate`;
    if (liveUrl !== defaultUrl) {
      setFormUrl(liveUrl);
      QRCode.toDataURL(liveUrl, {
        width: 512,
        margin: 2,
        color: { dark: '#111111', light: '#FFFFFF' },
      })
        .then(setQrDataUrl)
        .catch(() => undefined);
    }
  }, [defaultUrl]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || redirecting) return;
    setError('');

    const parsedAmount = Number(amount);
    if (fullName.trim().length < 2) return setError('Enter your full name.');
    if (!email.trim()) return setError('Enter a valid email address.');
    if (!Number.isFinite(parsedAmount) || parsedAmount < 100) {
      return setError('Minimum donation is ₦100.');
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          amount: Math.round(parsedAmount),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.authorizationUrl) {
        throw new Error(data?.error || 'Could not start donation payment.');
      }
      setRedirecting(true);
      window.location.assign(data.authorizationUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start donation payment.');
      setSubmitting(false);
    }
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(formUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left Donation Card */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white lg:col-span-7"
      >
        <div className="grid grid-cols-2 border-b border-[#E2E8F0]">
          <img
            src="/slumart-ui/steps/step-3.jpg"
            alt="Students smiling at school"
            className="aspect-[16/9] w-full object-cover object-top"
          />
          <img
            src="/slumart-ui/steps/step-4.jpg"
            alt="Children creating crayon art"
            className="aspect-[16/9] w-full object-cover object-top"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#F5A000]">Direct support</p>
              <h2 className="mt-1 text-[25px] leading-[30px] font-medium text-[#111111]">
                Support PET-bottle schools
              </h2>
            </div>
            <SpeakButton
              text="To donate: type your name, your email address, pick an amount, and tap the yellow Donate button to pay safely with Paystack."
              label="Listen"
            />
          </div>

          <p className="mt-2 text-sm text-[#525252]">
            No account needed — enter your name, email, and any amount below.
          </p>

          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="donorName" className="block text-sm font-semibold text-[#111111]">
                  Full name
                </label>
                <input
                  id="donorName"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#F5A000] focus:ring-2 focus:ring-[#F5A000]/25"
                />
              </div>

              <div>
                <label htmlFor="donorEmail" className="block text-sm font-semibold text-[#111111]">
                  Email address
                </label>
                <input
                  id="donorEmail"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-[48px] w-full rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm outline-none focus:border-[#F5A000] focus:ring-2 focus:ring-[#F5A000]/25"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#111111]">Choose amount (₦)</span>
              <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {PRESET_AMOUNTS.map((preset) => {
                  const active = Number(amount) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(String(preset))}
                      className={`min-h-[44px] rounded-full border text-sm font-semibold transition ${
                        active
                          ? 'border-[#111111] bg-[#111111] text-[#F5A000]'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      ₦{preset.toLocaleString('en-NG')}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex min-h-[48px] overflow-hidden rounded-lg border border-[#CBD5E1] bg-white focus-within:border-[#F5A000] focus-within:ring-2 focus-within:ring-[#F5A000]/25">
                <span className="grid w-12 place-items-center border-r border-[#E2E8F0] bg-[#F8FAFC] text-sm font-bold text-[#111111]">
                  ₦
                </span>
                <input
                  aria-label="Custom donation amount"
                  type="number"
                  min="100"
                  step="100"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter custom amount"
                  className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base font-medium outline-none"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-800">
              {error}
            </div>
          )}
          {redirecting && (
            <p className="mt-4 text-sm font-medium text-[#111111]">Opening Paystack checkout…</p>
          )}

          <button
            type="submit"
            disabled={submitting || redirecting}
            className="mt-6 inline-flex w-full min-h-[52px] items-center justify-center rounded-full bg-[#F5A000] px-6 py-3 text-base font-semibold text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
          >
            {redirecting
              ? 'Opening Paystack…'
              : submitting
                ? 'Starting checkout…'
                : `Donate ₦${(Number(amount) || 0).toLocaleString('en-NG')} Now →`}
          </button>

          <p className="mt-3 text-center text-xs text-[#525252]">
            Secured by Paystack · 100% direct NGO allocation.
          </p>
        </div>
      </form>

      {/* Right Black + Yellow QR & Share Panel */}
      <aside className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#111111] p-6 sm:p-8 text-white lg:col-span-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">Scan or share</p>
          <h2 className="mt-1.5 text-[1.5rem] leading-[1.2] font-semibold tracking-[-0.01em] text-white">
            Donation QR code
          </h2>
          <p className="mt-2 text-sm text-white/75">
            Scan this code with any phone camera to open this donation page.
          </p>

          <div className="mt-6 flex flex-col items-center rounded-xl bg-white p-5">
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="QR code linking to Slum Art Foundation donation form"
                className="h-52 w-52 object-contain"
              />
            )}
            <p className="mt-3 break-all text-center font-mono text-xs text-[#475569]">{formUrl}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={qrDataUrl}
            download="slum-art-donation-qr.png"
            className="inline-flex w-full min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
          >
            Download QR Code (PNG)
          </a>
          <button
            type="button"
            onClick={copyUrl}
            className="inline-flex w-full min-h-[46px] items-center justify-center rounded-full border border-white/30 bg-transparent px-5 text-sm font-semibold text-white transition hover:border-[#F5A000] hover:text-[#F5A000]"
          >
            {copied ? 'Donation link copied ✓' : 'Copy donation link'}
          </button>
        </div>
      </aside>
    </div>
  );
}
