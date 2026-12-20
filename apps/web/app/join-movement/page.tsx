'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import { SpeakButton } from '@/components/SpeakButton';

export default function JoinMovementPage() {
  const [slide, setSlide] = useState<1 | 2 | 3>(1);

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Direct Donate" />

      <main className="container py-10 md:py-16">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          {/* Carousel Indicator Header */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#111111] px-6 py-4 text-white">
            <span className="text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">
              Step {slide} of 3 · Join with heart
            </span>
            <div className="flex items-center gap-2">
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Step ${n}`}
                  onClick={() => setSlide(n)}
                  className={`h-2 rounded-full transition-all ${
                    slide === n ? 'w-8 bg-[#F5A000]' : 'w-2.5 bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>

          {slide === 1 && (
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
                    1. Build 36 PET-Bottle Schools
                  </h1>
                  <SpeakButton
                    text="We would be glad if you could donate a fee of 1,000 naira per month for 12 months. We want to build 36 PET bottle schools across Nigeria."
                    label="Listen"
                  />
                </div>

                <p className="text-base sm:text-lg leading-[1.65] text-[#111111]">
                  We would be glad if you could donate a fee of{' '}
                  <strong>₦1,000 per month for 12 months</strong> — we want to build{' '}
                  <strong>36 PET-bottle schools across Nigeria</strong>.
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
          )}

          {slide === 2 && (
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
                    2. Create a Community Together
                  </h1>
                  <SpeakButton
                    text="And we would love to create a community. Please invite 3 friends to join and donate to make building 36 PET bottle schools across Nigeria happen."
                    label="Listen"
                  />
                </div>

                <p className="text-base sm:text-lg leading-[1.65] text-[#111111]">
                  And we would love to create a community — please invite{' '}
                  <strong>3 friends</strong> to join and donate to make building{' '}
                  <strong>36 PET-bottle schools across Nigeria</strong> happen.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSlide(1)}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#CBD5E1] px-6 text-sm font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlide(3)}
                    className="inline-flex min-w-[164px] min-h-[50px] items-center justify-center rounded-full bg-[#F5A000] px-7 text-base font-semibold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          )}

          {slide === 3 && (
            <div>
              <div className="aspect-[16/9] w-full bg-[#111111]">
                <img
                  src="/slumart-ui/steps/step-4.jpg"
                  alt="Children creating art at Slum Art Foundation"
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-[1.75rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#111111]">
                    Donate to a Subscription
                  </h1>
                  <SpeakButton
                    text="Donate 1,000 naira per month, or 12,000 naira for 12 months. Behind every recycled plastic bottle is a child hoping for a seat in a safe, bright classroom. As part of our appreciation for your donation and invitation, we will give you premium access to SlumFilms movies, where you can watch our content."
                    label="Listen"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#F5A000] bg-[#F8FAFC] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">
                      Monthly Gift
                    </p>
                    <p className="mt-1 text-3xl font-bold text-[#111111]">₦1,000 / month</p>
                    <p className="mt-1 text-xs text-[#475569]">Monthly classroom &amp; art gift</p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#475569]">
                      Full Year Gift
                    </p>
                    <p className="mt-1 text-3xl font-bold text-[#111111]">₦12,000 / 12 months</p>
                    <p className="mt-1 text-xs text-[#475569]">One whole year for a young dreamer</p>
                  </div>
                </div>

                {/* Pre-payment Appreciation Section for SlumFilms */}
                <div className="rounded-xl border border-[#111111]/15 bg-[#111111] p-5 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[#F5A000]">
                    Our Appreciation Gift · SlumFilms Access
                  </p>
                  <p className="mt-2 text-sm sm:text-base leading-[1.6] text-white/90">
                    As part of our appreciation for your donation and invitation, we would be giving
                    you <strong>premium access to SlumFilms movies</strong>, where you can watch
                    our content — exclusive stories, documentaries, and films — once activated.
                  </p>
                </div>

                <p className="text-base leading-[1.6] text-[#475569]">
                  Behind every recycled plastic bottle is a child hoping for a seat in a safe, bright
                  classroom.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSlide(2)}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#CBD5E1] px-6 text-sm font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                    >
                      ← Back
                    </button>
                    <Link
                      href="/about"
                      className="inline-flex min-h-[48px] items-center rounded-full border border-[#CBD5E1] px-5 text-sm font-semibold text-[#111111] transition hover:border-[#111111]"
                    >
                      Read Slum Art story
                    </Link>
                  </div>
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
