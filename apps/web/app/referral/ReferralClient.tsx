'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase';

export type ReferralStatus = {
  found: boolean;
  paid?: boolean;
  referral_code?: string;
  qualified?: number;
  required?: number;
  remaining?: number;
  access_granted?: boolean;
};

export function ReferralClient({
  registrationId,
  initialStatus,
  origin,
}: {
  registrationId: string;
  initialStatus: ReferralStatus | null;
  origin: string;
}) {
  const [status, setStatus] = useState<ReferralStatus | null>(initialStatus);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const { data } = await createSupabaseBrowserClient().rpc('get_referral_status', { p_registration_id: registrationId });
    if (data) setStatus(data as ReferralStatus);
  }, [registrationId]);

  useEffect(() => {
    if (!registrationId) return;
    if (!initialStatus) load();
    // Keep progress live as friends pay (faster polling if payment is still pending).
    const timer = setInterval(load, status?.paid ? 15_000 : 4_000);
    return () => clearInterval(timer);
  }, [registrationId, initialStatus, status?.paid, load]);

  if (!registrationId) return <main className="mx-auto max-w-2xl p-8"><p>Missing registration.</p></main>;
  if (!status) return <main className="mx-auto max-w-2xl p-8"><p>Confirming your payment…</p></main>;
  if (!status.found) return <main className="mx-auto max-w-2xl p-8"><p>Registration not found.</p></main>;

  if (!status.paid) {
    return (
      <main className="mx-auto max-w-2xl p-6 md:p-12">
        <Link href="/" className="display text-xl">THE BOTTLE &amp; THE BOOK</Link>
        <p className="eyebrow mt-10">Payment pending</p>
        <h1 className="display mt-3 text-4xl">CONFIRMING YOUR PAYMENT…</h1>
        <p className="mt-4 leading-7 text-muted">
          We haven't received final confirmation from Paystack yet. This page checks automatically every few seconds.
        </p>
        <button type="button" className="btn btn-dark mt-6" onClick={load}>Check again</button>
      </main>
    );
  }

  const base = typeof window !== 'undefined' ? window.location.origin : origin;
  const link = `${base}/?ref=${status.referral_code}`;
  const required = status.required ?? 3;
  const qualified = status.qualified ?? 0;
  const remaining = status.remaining ?? Math.max(required - qualified, 0);
  const pct = Math.min(100, Math.round((qualified / required) * 100));

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback: user can still select the input text directly.
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6 md:p-12">
      <Link href="/" className="display text-xl">THE BOTTLE &amp; THE BOOK</Link>

      <div className="mt-8 border-2 border-ink bg-amber p-6 md:p-8">
        <p className="eyebrow text-ink">Payment confirmed</p>
        <h1 className="display mt-2 text-4xl md:text-5xl">YOU&apos;VE JOINED THE WAITLIST.</h1>
        <p className="mt-3 text-sm font-medium leading-6 text-ink">
          Your 12-month subscription has started and your spot on the Guinness World Record waitlist is saved.
          <strong> Creating an account is not compulsory</strong> — everything is tracked automatically with your email and unique referral link below.
        </p>
      </div>

      {status.access_granted ? (
        <div className="mt-6 border-2 border-ink bg-white p-6">
          <p className="eyebrow text-amber">Unlocked</p>
          <p className="mt-2 font-bold leading-7">
            You&apos;ve reached {required} paid referrals! Your Guinness World Record access email is queued and on its way to your inbox.
          </p>
        </div>
      ) : (
        <section className="mt-6 border-2 border-ink bg-white p-6">
          <p className="eyebrow text-amber">What to do next</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-ink">
            <li><strong>Copy your unique referral link</strong> below (or tap Share on WhatsApp).</li>
            <li><strong>Refer {remaining} {remaining === 1 ? 'person' : 'people'} to subscribe for 12 months</strong> using your link.</li>
            <li>Once all {required} complete their payment, your <strong>Guinness World Record access email</strong> is automatically sent to your inbox.</li>
          </ol>
        </section>
      )}

      <div className="mt-6">
        <p className="text-xs font-black uppercase tracking-wider text-muted">Your unique referral link</p>
        <div className="mt-2 flex flex-col border-2 border-ink bg-white sm:flex-row">
          <input
            readOnly
            value={link}
            aria-label="Your unique referral link"
            className="min-w-0 flex-1 px-4 py-3.5 text-sm font-medium outline-none sm:py-4"
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className="btn btn-dark w-full shrink-0 sm:w-auto" onClick={copyLink}>
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            className="btn btn-primary w-full sm:w-auto"
            href={`https://wa.me/?text=${encodeURIComponent(`I just joined The Bottle & The Book Guinness World Record waitlist! Subscribe for 12 months with my link to help build PET-bottle schools across Nigeria: ${link}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Share on WhatsApp
          </a>
          <Link href="/" className="btn w-full bg-white sm:w-auto">Back to homepage</Link>
        </div>
      </div>

      <div className="mt-10 border-t border-black/15 pt-6">
        <div className="flex justify-between text-sm font-bold">
          <span>{qualified} of {required} paid 12-month referrals</span>
          <span>{pct}%</span>
        </div>
        <div className="mt-2 h-3 border border-ink bg-white">
          <div className="h-full bg-amber transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-3 text-xs leading-5 text-muted">
          A referral counts as soon as the person you invited completes their subscription payment. Bookmark this page to check your progress anytime — no account required.
        </p>
      </div>
    </main>
  );
}
