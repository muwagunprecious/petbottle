'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import type { ReferralDashboardSummary } from '@/lib/referrals';

interface MemberReferralClientProps {
  profile: {
    id: string;
    fullName: string;
    email: string;
    membershipStatus: string;
    role: string;
  };
  initialSummary: ReferralDashboardSummary;
  verificationNotice?: string | null;
}

export function MemberReferralClient({
  profile,
  initialSummary,
  verificationNotice,
}: MemberReferralClientProps) {
  const [summary, setSummary] = useState<ReferralDashboardSummary>(initialSummary);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch('/api/referrals/me', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (json?.summary) setSummary(json.summary);
      } catch {
        // ignore transient poll error
      }
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const link = summary.referralLink || '';
  const shareText = encodeURIComponent(
    `Join the Slum Art Foundation movement! Complete your ₦1,000 membership via my link and unlock African films, documentaries & community tasks: ${link}`
  );
  const shareUrl = encodeURIComponent(link);

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard restrictions
    }
  }

  return (
    <div className="min-h-screen bg-[#092C2F] text-white">
      <BrandNav
        loggedInEmail={profile.email}
        role={profile.role}
        primaryHref={summary.isActivated ? '/dashboard' : '/referral'}
        primaryLabel={summary.isActivated ? 'Enter Dashboard' : `${summary.verifiedCount}/3 Referrals`}
      />

      <main className="container py-10 md:py-16">
        {verificationNotice && (
          <div className="mb-6 rounded-xl border border-[#09C9AC] bg-[#09C9AC]/15 px-5 py-4 text-sm text-[#39E3C5]">
            {verificationNotice}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          <section className="rounded-2xl border border-white/10 bg-[#103F42] p-7 md:p-9 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-block rounded-full bg-[#09C9AC]/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#39E3C5]">
                {summary.isActivated ? 'Membership Active' : 'Step 3 of 4 · Referral Activation'}
              </span>
              <span className="font-mono text-xs text-white/70">
                CODE: <strong className="text-[#39E3C5]">{summary.referralCode || 'PENDING'}</strong>
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl md:text-4xl font-bold leading-tight text-white">
              {summary.isActivated
                ? 'Your Membership Dashboard Is Unlocked.'
                : `${summary.verifiedCount} of 3 Paid Referrals Verified.`}
            </h1>
            <p className="mt-2 text-sm text-white/80">
              {summary.isActivated
                ? 'All three qualifying invitations have been verified. Enter your streaming library and task centre now.'
                : `Invite ${Math.max(0, 3 - summary.verifiedCount)} more paying member${
                    3 - summary.verifiedCount === 1 ? '' : 's'
                  } using your link below to activate your dashboard.`}
            </p>

            {/* Progress bar */}
            <div className="mt-6 rounded-xl bg-[#092C2F] p-5 border border-white/10">
              <div className="flex items-center justify-between text-xs font-mono uppercase">
                <span className="text-[#39E3C5]">
                  {summary.verifiedCount} OF {summary.requiredCount} REFERRALS COMPLETED
                </span>
                <span className="text-white">{summary.progressPercent}%</span>
              </div>
              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#09C9AC] transition-all duration-500"
                  style={{ width: `${summary.progressPercent}%` }}
                />
              </div>
            </div>

            {summary.isActivated && (
              <div className="mt-6">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#09C9AC] px-7 py-4 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5]"
                >
                  Open Member Content Dashboard →
                </Link>
              </div>
            )}

            {/* Unique Referral Link + Social Share */}
            <div className="mt-8 rounded-2xl border border-white/10 bg-[#092C2F]/80 p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">
                Your Unique Invitation Link
              </p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  readOnly
                  value={link}
                  aria-label="Your unique referral link"
                  className="w-full rounded-xl border border-white/15 bg-[#103F42] px-4 py-3 font-mono text-xs text-white outline-none"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="shrink-0 rounded-xl bg-[#09C9AC] px-5 py-3 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5]"
                >
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={`https://wa.me/?text=${shareText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-white/15 bg-[#103F42] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#09C9AC] hover:text-[#39E3C5]"
                >
                  Share to WhatsApp
                </a>
                <a
                  href={`https://t.me/share/url?url=${shareUrl}&text=${shareText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-white/15 bg-[#103F42] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#09C9AC] hover:text-[#39E3C5]"
                >
                  Share to Telegram
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-white/15 bg-[#103F42] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#09C9AC] hover:text-[#39E3C5]"
                >
                  Share to Facebook
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    'Join Slum Art Foundation Movement'
                  )}&body=${shareText}`}
                  className="rounded-lg border border-white/15 bg-[#103F42] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#09C9AC] hover:text-[#39E3C5]"
                >
                  Share by Email
                </a>
              </div>
            </div>

            {/* 3 Referral Slots */}
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {summary.slots.map((slot) => {
                const verified = slot.status === 'VERIFIED' && !slot.fraudFlag;
                const pending = slot.status === 'PENDING_PAYMENT';
                return (
                  <div
                    key={slot.slotNumber}
                    className={`rounded-xl border p-5 ${
                      verified
                        ? 'border-[#09C9AC] bg-[#09C9AC]/10'
                        : pending
                        ? 'border-white/25 bg-[#092C2F]'
                        : 'border-white/10 bg-[#092C2F]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase">
                      <span className="text-white/70">REFERRAL 0{slot.slotNumber}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          verified
                            ? 'bg-[#09C9AC] text-[#092C2F]'
                            : pending
                            ? 'bg-white/15 text-[#39E3C5]'
                            : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {verified ? 'VERIFIED' : pending ? 'AWAITING PAY' : 'PENDING'}
                      </span>
                    </div>
                    <p className="mt-3 font-display text-base font-bold text-white">{slot.displayName}</p>
                    <p className="mt-1 font-mono text-[11px] text-white/60">
                      {slot.maskedEmail || 'Share link to invite'}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-white/10 bg-[#103F42] p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">Live Metrics</p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-[#092C2F] p-3">
                  <dt className="font-mono text-[10px] uppercase text-white/60">Clicks</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-white">{summary.totalClicks}</dd>
                </div>
                <div className="rounded-xl bg-[#092C2F] p-3">
                  <dt className="font-mono text-[10px] uppercase text-white/60">Signups</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-white">{summary.registeredCount}</dd>
                </div>
                <div className="rounded-xl bg-[#092C2F] p-3">
                  <dt className="font-mono text-[10px] uppercase text-[#39E3C5]">Paid</dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-[#09C9AC]">
                    {summary.verifiedCount}/3
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl bg-[#F7F7F2] p-6 text-[#171B1B]">
              <h2 className="font-display text-lg font-bold text-[#092C2F]">
                What counts toward activation?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5D6B6C]">
                Only genuine accounts registered through your link whose ₦1,000 qualifying payment is
                server-verified count toward unlocking your dashboard.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-[#171B1B]/85">
                <li>• Link clicks alone do not count</li>
                <li>• Unpaid registrations stay Pending</li>
                <li>• Duplicate or self-referred accounts are blocked</li>
                <li>• Refunded payments automatically revoke credit</li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
