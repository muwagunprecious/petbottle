'use client';

import { useEffect, useState, type FormEvent } from 'react';
import QRCode from 'qrcode';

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

    // Warm up Paystack DNS/TLS immediately for instant checkout redirect.
    for (const rel of ['dns-prefetch', 'preconnect'] as const) {
      const link = document.createElement('link');
      link.rel = rel;
      link.href = 'https://checkout.paystack.com';
      document.head.appendChild(link);
    }

    // Regenerate QR code if the user is visiting on a custom domain / ngrok URL.
    const liveUrl = `${window.location.origin}/donate`;
    if (liveUrl !== defaultUrl) {
      setFormUrl(liveUrl);
      QRCode.toDataURL(liveUrl, {
        width: 512,
        margin: 2,
        color: { dark: '#171717', light: '#FFFFFF' },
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
    if (!Number.isFinite(parsedAmount) || parsedAmount < 100) return setError('Minimum donation is ₦100.');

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
    <div className="mt-8 grid gap-6 sm:mt-10 sm:gap-8 lg:grid-cols-12">
      <form onSubmit={handleSubmit} className="border-2 border-ink bg-white p-5 sm:p-6 md:p-9 lg:col-span-7">
        <p className="eyebrow text-amber">Direct donation</p>
        <h2 className="display mt-2 text-2xl sm:text-3xl md:text-4xl">SUPPORT PET-BOTTLE SCHOOLS.</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Enter your name, email, and any amount you wish to give. No account required — you&apos;ll be taken straight to Paystack secure checkout.
        </p>

        <div className="mt-6 space-y-5">
          <label className="block text-sm font-bold">
            Full name
            <input
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="mt-2 h-12 w-full border border-ink bg-canvas px-4 text-base outline-none focus:bg-white sm:text-sm"
            />
          </label>

          <label className="block text-sm font-bold">
            Email address
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-2 h-12 w-full border border-ink bg-canvas px-4 text-base outline-none focus:bg-white sm:text-sm"
            />
          </label>

          <div>
            <span className="block text-sm font-bold">Donation amount (₦)</span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PRESET_AMOUNTS.map((preset) => {
                const active = Number(amount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`h-11 border border-ink text-xs font-black transition-colors sm:text-sm ${
                      active ? 'bg-amber text-ink' : 'bg-canvas hover:bg-amber/30'
                    }`}
                  >
                    ₦{preset.toLocaleString('en-NG')}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex h-14 border border-ink bg-canvas focus-within:bg-white">
              <span className="grid w-14 place-items-center border-r border-ink font-black">₦</span>
              <input
                aria-label="Custom donation amount"
                type="number"
                min="100"
                step="100"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="min-w-0 flex-1 bg-transparent px-4 text-base font-bold outline-none"
              />
            </div>
          </div>
        </div>

        {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}
        {redirecting && <p className="mt-4 text-sm font-bold text-ink">Opening Paystack checkout…</p>}

        <button type="submit" disabled={submitting || redirecting} className="btn btn-dark mt-7 w-full">
          {redirecting
            ? 'Opening Paystack…'
            : submitting
              ? 'Starting checkout…'
              : `Donate ₦${(Number(amount) || 0).toLocaleString('en-NG')}`}
        </button>
        <p className="mt-3 text-center text-xs text-muted">
          Verified securely via Paystack · Recorded directly in Supabase.
        </p>
      </form>

      <aside className="flex flex-col justify-between border-2 border-ink bg-amber p-6 md:p-8 lg:col-span-5">
        <div>
          <p className="eyebrow text-ink">Scan to donate</p>
          <h2 className="display mt-2 text-3xl">DONATION QR CODE.</h2>
          <p className="mt-2 text-sm leading-6 text-ink/85">
            Print or display this QR code on the PET-bottle vehicle, flyers, or screens. Anyone who scans it lands straight on this donation form.
          </p>

          <div className="mt-6 flex flex-col items-center border-2 border-ink bg-white p-5">
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="QR code linking to The Bottle & The Book donation form"
                className="h-56 w-56 object-contain"
              />
            )}
            <p className="mt-3 break-all text-center font-mono text-xs text-muted">{formUrl}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={qrDataUrl}
            download="bottle-and-book-donation-qr.png"
            className="btn btn-dark w-full text-center"
          >
            Download QR Code (PNG)
          </a>
          <button type="button" onClick={copyUrl} className="btn w-full bg-white">
            {copied ? 'Donation link copied!' : 'Copy donation link'}
          </button>
        </div>
      </aside>
    </div>
  );
}
