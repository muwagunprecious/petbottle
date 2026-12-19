'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import { SpeakButton } from '@/components/SpeakButton';

export default function JoinMovementPage() {
  const [slide, setSlide] = useState<1 | 2>(1);

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Direct Donate" />

      <main className="container py-10 md:py-16">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          {/* Carousel Indicator Header */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#111111] px-6 py-4 text-white">
            <span className="text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">
              Step {slide} of 2 · Join with heart
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Step 1"
                onClick={() => setSlide(1)}
                className={`h-2 rounded-full transition-all ${
                  slide === 1 ? 'w-8 bg-[#F5A000]' : 'w-2.5 bg-white/30'
                }`}
              />
              <button
                type="button"
                aria-label="Step 2"
                onClick={() => setSlide(2)}
                className={`h-2 rounded-full transition-all ${
                  slide === 2 ? 'w-8 bg-[#F5A000]' : 'w-2.5 bg-white/30'
                }`}
              />
            </div>
          </div>

          {slide === 1 ? (
            <div>
              <div className="aspect-[16/9] w-full bg-[#111111]">
                <img
                  src="/slumart-ui/programs/community-1.jpg"
                  alt="Children waiting for safe classrooms in Nigeria"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-[1.75rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#111111]">
                    1. Donate to a Subscription
                  </h1>
                  <SpeakButton
                    text="Step 1. Donate 1,000 naira per month, or 12,000 naira for 12 months, to give a child art, hope, and a safe classroom. Tap Next when ready."
                    label="Listen"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#F5A000] bg-[#F8FAFC] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">Monthly Gift</p>
                    <p className="mt-1 text-3xl font-bold text-[#111111]">₦1,000 / month</p>
                    <p className="mt-1 text-xs text-[#475569]">Monthly classroom &amp; art gift</p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#475569]">Full Year Gift</p>
                    <p className="mt-1 text-3xl font-bold text-[#111111]">₦12,000 / 12 months</p>
                    <p className="mt-1 text-xs text-[#475569]">One whole year for a young dreamer</p>
                  </div>
                </div>

                <p className="text-base leading-[1.6] text-[#475569]">
                  Behind every recycled plastic bottle is a child hoping for a seat in a safe, bright classroom.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link
                    href="/about"
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[#CBD5E1] px-5 text-sm font-semibold text-[#111111] transition hover:border-[#111111]"
                  >
                    Read Slum Art story
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSlide(2)}
                    className="inline-flex min-w-[164px] min-h-[50px] items-center justify-center rounded-full bg-[#F5A000] px-7 text-base font-semibold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="aspect-[16/9] w-full bg-[#111111]">
                <img
                  src="/slumart-ui/pet-school-kids.jpg"
                  alt="Joyful Nigerian children inside PET-bottle classroom"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-[1.75rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#111111]">
                    2. Build a Community Together
                  </h1>
                  <SpeakButton
                    text="You will donate a 1,000 naira fee, and we would love to create a community. Please invite 3 friends to join and donate to make building 36 PET bottle schools across Nigeria happen. Once all 3 donate, your videos and tasks open immediately."
                    label="Listen"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                    >
                      <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-[#F5A000]">
                        {n}
                      </span>
                      <p className="mt-1.5 text-xs font-semibold text-[#111111]">Friend {n}</p>
                    </div>
                  ))}
                </div>

                <p className="text-base leading-[1.6] text-[#111111]">
                  You will <strong>donate a ₦1,000 fee</strong>, and we would love to create a
                  community — please invite <strong>3 friends</strong> to join and donate to make
                  building <strong>36 PET-bottle schools across Nigeria</strong> happen. Once all 3
                  donate, your videos and tasks open immediately.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSlide(1)}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#CBD5E1] px-6 text-sm font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                  >
                    ← Back
                  </button>
                  <Link
                    href="/register?confirmed=1"
                    className="inline-flex min-w-[208px] min-h-[52px] items-center justify-center rounded-full bg-[#F5A000] px-7 text-base font-semibold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Okay, Donate &amp; Join →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
