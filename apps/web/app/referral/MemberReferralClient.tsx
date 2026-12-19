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
    `Join the Slum Art Foundation movement! Complete your ₦1,000 membership via my link to unlock African films & creative tasks: ${link}`
  );
  const shareUrl = encodeURIComponent(link);

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav
        loggedInEmail={profile.email}
        role={profile.role}
        primaryHref={summary.isActivated ? '/dashboard' : '/referral'}
        primaryLabel={summary.isActivated ? 'Enter dashboard' : `${summary.verifiedCount}/3 Referrals`}
      />

      <main className="container py-12 md:py-16">
        {verificationNotice && (
          <div className="mb-6 rounded-[8px] border border-[#F5A000] bg-[#FAFAFA] px-5 py-4 text-sm text-[#111111]">
            {verificationNotice}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          <section className="rounded-[8px] border border-[#e5e7eb] bg-white p-7 md:p-9 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-[#F5A000]">
                {summary.isActivated ? 'Membership active' : 'Step 3 of 4 · Referral activation'}
              </span>
              <span className="text-xs text-[#525252]">
                Code: <strong className="text-[#111111]">{summary.referralCode || 'PENDING'}</strong>
              </span>
            </div>

            <h1 className="mt-3 text-[31px] leading-[37px] font-medium text-[#111111]">
              {summary.isActivated
                ? 'Your membership dashboard is unlocked.'
                : `${summary.verifiedCount} of 3 paid referrals verified.`}
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#525252]">
              {summary.isActivated
                ? 'All three qualifying invitations have been verified. Enter your streaming library and task centre now.'
                : `Invite ${Math.max(0, 3 - summary.verifiedCount)} more paying member${
                    3 - summary.verifiedCount === 1 ? '' : 's'
                  } using your link below to activate your dashboard.`}
            </p>

            {/* Progress bar */}
            <div className="mt-6 rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#111111]">
                <span>
                  {summary.verifiedCount} of {summary.requiredCount} referrals completed
                </span>
                <span>{summary.progressPercent}%</span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#e5e7eb]">
                <div
                  className="h-full rounded-full bg-[#F5A000] transition-all duration-500"
                  style={{ width: `${summary.progressPercent}%` }}
                />
              </div>
            </div>

            {summary.isActivated && (
              <div className="mt-6">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-7 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
                >
                  Open member streaming dashboard →
                </Link>
              </div>
            )}

            {/* Unique Referral Link + Social Share */}
            <div className="mt-8 rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-6">
              <p className="text-sm font-medium text-[#111111]">Your unique invitation link</p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  readOnly
                  value={link}
                  aria-label="Your unique referral link"
                  className="w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-xs text-[#111111] outline-none"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex min-w-[114px] min-h-[44px] shrink-0 items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
                >
                  {copied ? 'Copied!' : 'Copy link'}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5 text-xs">
                <a
                  href={`https://wa.me/?text=${shareText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[4px] border border-[#111111] bg-white px-3.5 py-2 text-[#111111] hover:bg-[#111111] hover:text-white"
                >
                  Share to WhatsApp
                </a>
                <a
                  href={`https://t.me/share/url?url=${shareUrl}&text=${shareText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[4px] border border-[#111111] bg-white px-3.5 py-2 text-[#111111] hover:bg-[#111111] hover:text-white"
                >
                  Share to Telegram
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-[4px] border border-[#111111] bg-white px-3.5 py-2 text-[#111111] hover:bg-[#111111] hover:text-white"
                >
                  Share to Facebook
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    'Join Slum Art Foundation Movement'
                  )}&body=${shareText}`}
                  className="rounded-[4px] border border-[#111111] bg-white px-3.5 py-2 text-[#111111] hover:bg-[#111111] hover:text-white"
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
                    className={`rounded-[8px] border p-5 ${
                      verified ? 'border-[#F5A000] bg-white' : 'border-[#e5e7eb] bg-[#FAFAFA]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#525252]">Referral 0{slot.slotNumber}</span>
                      <span
                        className={`rounded-[4px] px-2 py-0.5 text-[11px] font-medium ${
                          verified
                            ? 'bg-[#F5A000] text-[#111111]'
                            : pending
                            ? 'bg-[#111111] text-white'
                            : 'border border-[#e5e7eb] bg-white text-[#525252]'
                        }`}
                      >
                        {verified ? 'Verified' : pending ? 'Awaiting Pay' : 'Pending'}
                      </span>
                    </div>
                    <p className="mt-3 text-base font-medium text-[#111111]">{slot.displayName}</p>
                    <p className="mt-1 text-xs text-[#525252]">
                      {slot.maskedEmail || 'Share link to invite'}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-[8px] border border-[#e5e7eb] bg-[#111111] p-6 text-white">
              <p className="text-xs font-medium text-[#F5A000]">Live metrics</p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-[6px] bg-[#171717] p-3">
                  <dt className="text-[11px] text-white/60">Clicks</dt>
                  <dd className="mt-1 text-2xl font-bold text-white">{summary.totalClicks}</dd>
                </div>
                <div className="rounded-[6px] bg-[#171717] p-3">
                  <dt className="text-[11px] text-white/60">Signups</dt>
                  <dd className="mt-1 text-2xl font-bold text-white">{summary.registeredCount}</dd>
                </div>
                <div className="rounded-[6px] bg-[#171717] p-3">
                  <dt className="text-[11px] text-[#F5A000]">Paid</dt>
                  <dd className="mt-1 text-2xl font-bold text-[#F5A000]">
                    {summary.verifiedCount}/3
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-6 text-[#111111]">
              <h2 className="text-lg font-medium text-[#111111]">
                What counts toward activation?
              </h2>
              <p className="mt-2 text-xs leading-5 text-[#525252]">
                Only genuine accounts registered through your link whose ₦1,000 qualifying payment is
                server-verified count toward unlocking your dashboard.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-[#111111]">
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
