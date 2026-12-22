'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import { MovementProgressBar } from '@/components/MovementProgressBar';
import { SpeakButton } from '@/components/SpeakButton';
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
    `Join me on Slum Art Foundation! Register and pay ₦1,000 using my link: ${link}`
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
        primaryHref={summary.isActivated ? '/slumfilms' : '/referral'}
        primaryLabel={summary.isActivated ? 'Enter SlumFilms' : `${summary.verifiedCount}/3 Paid`}
      />

      <main className="container py-8 md:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-7">
            <MovementProgressBar
              currentStage="referral"
              percent={
                summary.isActivated
                  ? 100
                  : summary.verifiedCount === 2
                  ? 97
                  : summary.verifiedCount === 1
                  ? 95
                  : 92
              }
              stepLabel={
                summary.isActivated
                  ? 'Unlocked · 3 of 3 Friends Paid'
                  : `Referral Step · ${summary.verifiedCount} of ${summary.requiredCount} Friends Paid`
              }
            />
          </div>

          {verificationNotice && (
            <div className="mb-6 rounded-[8px] border border-[#F5A000] bg-[#FAFAFA] px-5 py-4 text-sm font-medium text-[#111111]">
              {verificationNotice}
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-12">
            <section className="rounded-[8px] border border-[#e5e7eb] bg-white p-6 sm:p-8 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-[28px] leading-[34px] font-bold text-[#111111]">
                  {summary.isActivated
                    ? 'Unlocked! Open your movies.'
                    : `Invite ${Math.max(0, 3 - summary.verifiedCount)} more friend${
                        3 - summary.verifiedCount === 1 ? '' : 's'
                      }`}
                </h1>
                <SpeakButton
                  text={
                    summary.isActivated
                      ? 'Congratulations! Your 3 friends paid. Tap the big yellow button to watch movies and open tasks.'
                      : `Step 3. Share your link on WhatsApp with 3 friends. Once all 3 pay 1,000 naira, your movies open right here.`
                  }
                  label="Hear step 3"
                />
              </div>

              <p className="mt-2 text-sm text-[#525252]">
                {summary.isActivated
                  ? 'All 3 caring friends have donated! Thank you for building classrooms.'
                  : 'We are building a caring community — share on WhatsApp so 3 friends join and donate ₦1,000.'}
              </p>

              {/* Progress bar */}
              <div className="mt-6 rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#111111]">
                  <span>
                    {summary.verifiedCount} of {summary.requiredCount} donated
                  </span>
                  <span>{summary.progressPercent}%</span>
                </div>
                <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#e5e7eb]">
                  <div
                    className="h-full rounded-full bg-[#F5A000] transition-all duration-500"
                    style={{ width: `${summary.progressPercent}%` }}
                  />
                </div>
              </div>

              {summary.isActivated && (
                <div className="mt-6">
                  <Link
                    href="/slumfilms"
                    className="inline-flex w-full sm:w-auto min-h-[52px] items-center justify-center rounded-[6px] bg-[#F5A000] px-8 text-base font-bold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Open Movies &amp; Tasks →
                  </Link>
                </div>
              )}

              {/* Primary 1-tap Share box */}
              <div className="mt-6 rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-5 space-y-4">
                <a
                  href={`https://wa.me/?text=${shareText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full min-h-[52px] items-center justify-center gap-2 rounded-[6px] bg-[#16A34A] px-6 text-base font-bold text-white transition hover:bg-[#15803D]"
                >
                  Share on WhatsApp Now ↗
                </a>

                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    readOnly
                    value={link}
                    aria-label="Your unique referral link"
                    className="min-h-[44px] w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 text-xs text-[#111111]"
                  />
                  <button
                    type="button"
                    onClick={copyLink}
                    className="inline-flex min-w-[120px] min-h-[44px] shrink-0 items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-bold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    {copied ? 'Copied ✓' : 'Copy Link'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <a
                    href={`https://t.me/share/url?url=${shareUrl}&text=${shareText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[4px] border border-[#e5e7eb] bg-white px-3 py-1.5 text-[#111111] hover:border-[#111111]"
                  >
                    Telegram
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[4px] border border-[#e5e7eb] bg-white px-3 py-1.5 text-[#111111] hover:border-[#111111]"
                  >
                    Facebook
                  </a>
                  <a
                    href={`mailto:?subject=${encodeURIComponent('Join Slum Art Foundation')}&body=${shareText}`}
                    className="rounded-[4px] border border-[#e5e7eb] bg-white px-3 py-1.5 text-[#111111] hover:border-[#111111]"
                  >
                    Email
                  </a>
                </div>
              </div>

              {/* 3 Visual Friend Slots */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {summary.slots.map((slot) => {
                  const verified = slot.status === 'VERIFIED' && !slot.fraudFlag;
                  const pending = slot.status === 'PENDING_PAYMENT';
                  return (
                    <div
                      key={slot.slotNumber}
                      className={`rounded-[8px] border p-4 ${
                        verified ? 'border-[#F5A000] bg-white' : 'border-[#e5e7eb] bg-[#FAFAFA]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-[#F5A000]">
                          {verified ? '✓' : slot.slotNumber}
                        </span>
                        <span
                          className={`rounded-[4px] px-2 py-0.5 text-[11px] font-medium ${
                            verified
                              ? 'bg-[#F5A000] text-[#111111]'
                              : pending
                              ? 'bg-[#111111] text-white'
                              : 'border border-[#e5e7eb] bg-white text-[#525252]'
                          }`}
                        >
                          {verified ? 'Donated ✓' : pending ? 'Waiting Gift' : 'Open'}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-medium text-[#111111] truncate">{slot.displayName}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Right visual photo + stats */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-[#111111] text-white">
                <img
                  src="/slumart-ui/gallery/art-3.jpg"
                  alt="Slum Art community youth"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="p-5">
                  <p className="text-xs font-medium text-[#F5A000]">Live count</p>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-[6px] bg-[#171717] p-2.5">
                      <dt className="text-[11px] text-white/60">Clicks</dt>
                      <dd className="text-xl font-bold">{summary.totalClicks}</dd>
                    </div>
                    <div className="rounded-[6px] bg-[#171717] p-2.5">
                      <dt className="text-[11px] text-white/60">Joined</dt>
                      <dd className="text-xl font-bold">{summary.registeredCount}</dd>
                    </div>
                    <div className="rounded-[6px] bg-[#171717] p-2.5">
                      <dt className="text-[11px] text-[#F5A000]">Paid</dt>
                      <dd className="text-xl font-bold text-[#F5A000]">{summary.verifiedCount}/3</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
