'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BrandNav } from '@/components/BrandNav';

function PartnerMarksBand() {
  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <img
        src="/slumart-ui/slumart-logo-dark-ink.png"
        alt="Slum Art Mentorship & Support"
        className="h-6 w-auto object-contain"
      />
      <img
        src="/slumart-ui/gwr-official-attempt.png"
        alt="Guinness World Records Official Attempt"
        className="h-6 w-auto object-contain"
      />
      <div className="inline-flex items-center gap-1 text-[11px] font-black tracking-tight text-[#111111]">
        <span>ANIMATION</span>
        <span className="rounded bg-[#F97316] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
          HUB
        </span>
      </div>
    </div>
  );
}

export default function GuinnessWorldRecordPage() {
  const router = useRouter();
  const [slide, setSlide] = useState<1 | 2 | 3 | 4>(1);
  const [joinPromptOpen, setJoinPromptOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Donate" />

      <main className="container py-6 md:py-10">
        {/* Compact Frame (max-w-2xl) */}
        <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_10px_28px_rgba(17,17,17,0.06)]">
          {/* Carousel Header & Step Dots */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#111111] px-5 py-3 text-white">
            <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F5A000]">
              Slide {slide} of 4 · Guinness World Records
            </span>
            <div className="flex items-center gap-1.5">
              {([1, 2, 3, 4] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Slide ${n}`}
                  onClick={() => setSlide(n)}
                  className={`h-1.5 rounded-full transition-all ${
                    slide === n ? 'w-7 bg-[#F5A000]' : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* CAROUSEL 1: Comic Cover Hero */}
          {slide === 1 && (
            <div>
              <div className="w-full bg-[#FFA800]">
                <img
                  src="/slumart-ui/gwr/slide-1-cover.jpg"
                  alt="Guinness World Records Official Attempt: Largest Collaborative Comic Book by Adetunwase Adenle"
                  className="max-h-[380px] w-full object-cover"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-white px-5 py-4">
                <Link
                  href="/about"
                  className="inline-flex min-h-[40px] items-center rounded-full border border-[#CBD5E1] px-4 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
                >
                  Read Slum Art story
                </Link>
                <button
                  type="button"
                  onClick={() => setSlide(2)}
                  className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* CAROUSEL 2: Meet Adetunwase */}
          {slide === 2 && (
            <div>
              <div className="bg-white px-5 pt-6 pb-5 sm:px-8">
                <div className="mx-auto max-w-sm text-center">
                  <h1 className="text-[1.75rem] sm:text-[2.25rem] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#111111]">
                    Meet Adetunwase
                  </h1>
                  <div className="mt-1 flex justify-end pr-2">
                    <svg viewBox="0 0 180 14" className="h-3 w-28 sm:w-36" aria-hidden="true">
                      <path d="M4 9 C60 2, 130 2, 174 6 C145 13, 62 12, 4 9 Z" fill="#FFA800" />
                    </svg>
                  </div>
                </div>

                <div className="mt-5 grid items-center gap-6 md:grid-cols-12">
                  <div className="md:col-span-5 flex justify-center">
                    <div className="relative h-[200px] w-[190px] sm:h-[215px] sm:w-[205px] bg-[#FFA800] pt-3 px-2 flex items-end justify-center shadow-[7px_7px_0_#8B0000]">
                      <span
                        aria-hidden="true"
                        className="absolute -left-4 top-2.5 h-5 w-12 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -right-4 bottom-2.5 h-5 w-12 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                      />
                      <img
                        src="/slumart-ui/gwr/adetunwase-cutout.png"
                        alt="Adetunwase Adenle"
                        className="max-h-[188px] w-auto object-contain"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <p className="text-sm sm:text-[15px] leading-[1.55] text-[#111111]">
                      My name is <strong>Adetunwase Adenle</strong>, a 4x Guinness World Records
                      holder, artist, and art educator. Through Slum Art Foundation and Animation
                      Hub, I am on a mission to build 36 sustainable PET bottle schools across
                      Nigeria, transforming children&apos;s lives through creativity and education.
                    </p>
                    <PartnerMarksBand />
                  </div>
                </div>
              </div>

              <div className="relative h-6 w-full overflow-hidden bg-white">
                <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
                  <path d="M0 18 Q120 4 240 16 T480 14 T720 18 T960 12 T1200 18 L1200 40 L0 40 Z" fill="#9C4D22" />
                  <path d="M0 24 Q180 14 360 24 T720 22 T1080 26 L1200 24 L1200 40 L0 40 Z" fill="#7A3614" />
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={() => setSlide(1)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-xs font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setSlide(3)}
                  className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* CAROUSEL 3: Why are we doing this? */}
          {slide === 3 && (
            <div>
              <div className="grid md:grid-cols-12">
                <div className="md:col-span-6 flex flex-col justify-between bg-[#FFA800] p-6 sm:p-7 text-[#111111]">
                  <div>
                    <h1 className="text-[1.65rem] sm:text-[2.1rem] leading-[1.06] font-extrabold tracking-[-0.02em] text-white">
                      Why are we
                      <br />
                      doing this?
                    </h1>
                    <svg viewBox="0 0 120 10" className="mt-1.5 h-2 w-24" aria-hidden="true">
                      <path d="M2 7 C40 2, 85 2, 118 6 C85 8, 40 9, 2 7 Z" fill="#FFFFFF" />
                    </svg>

                    <div className="mt-4 relative pl-5 pr-1">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 -top-2 font-serif text-3xl font-black leading-none text-[#111111]"
                      >
                        “
                      </span>
                      <p className="text-[13px] sm:text-[14px] leading-[1.55] font-medium text-[#111111]">
                        As a fine art and animation teacher for over two decades, I realised that
                        many children in underserved communities, villages, and low-income families
                        lack access to quality education. This inspired us to build affordable,{' '}
                        <strong className="font-extrabold">sustainable PET bottle schools</strong>{' '}
                        and create an online learning platform to give more children access to
                        education, creativity, and digital skills, regardless of where they live.
                        <span
                          aria-hidden="true"
                          className="ml-1 inline-block align-bottom font-serif text-xl font-black leading-none text-[#111111]"
                        >
                          ”
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <PartnerMarksBand />
                  </div>
                </div>

                <div className="md:col-span-6 min-h-[260px] sm:min-h-[360px] bg-[#111111]">
                  <img
                    src="/slumart-ui/gwr/slide-3-pet-school.jpg"
                    alt="Slum Art sustainable PET bottle school"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={() => setSlide(2)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-xs font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setSlide(4)}
                  className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* CAROUSEL 4: Why Should You Join Us? */}
          {slide === 4 && (
            <div>
              <div className="grid md:grid-cols-12">
                <div className="relative md:col-span-6 flex min-h-[300px] sm:min-h-[370px] items-end justify-center overflow-hidden bg-[#FFA800] px-4 pt-16">
                  <svg
                    viewBox="0 0 380 320"
                    className="pointer-events-none absolute inset-x-0 top-2 mx-auto w-[300px] sm:w-[330px]"
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id="joinArcPath"
                        d="M 22,290 A 168,168 0 1,1 358,290"
                        fill="none"
                      />
                    </defs>
                    <text fill="#FFFFFF" fontSize="20" fontWeight="900" letterSpacing="1.2">
                      <textPath href="#joinArcPath" startOffset="50%" textAnchor="middle">
                        Adetunwase · Akanni · Adenle
                      </textPath>
                    </text>
                  </svg>

                  <div className="relative z-10 flex items-end justify-center">
                    <img
                      src="/slumart-ui/gwr/adetunwase-profile.png"
                      alt="Adetunwase Akanni Adenle profile"
                      className="max-h-[245px] sm:max-h-[275px] w-auto object-contain [filter:drop-shadow(4px_0_0_#ffffff)_drop-shadow(-4px_0_0_#ffffff)_drop-shadow(0_-4px_0_#ffffff)_drop-shadow(8px_-4px_0_#8B0000)]"
                    />
                  </div>
                </div>

                <div className="md:col-span-6 flex flex-col justify-center bg-white p-6 sm:p-8 text-[#111111]">
                  <h1 className="text-[1.65rem] sm:text-[2.1rem] leading-[1.08] font-extrabold tracking-[-0.02em] text-[#111111]">
                    Why Should{' '}
                    <br />
                    You Join Us?
                  </h1>

                  <div className="mt-4 space-y-3 text-sm leading-[1.55] text-[#111111]">
                    <p>
                      We cannot do this alone. We need your voice, your action, and your impact to
                      build a brighter future for the next generation.
                    </p>
                    <p>
                      Together, we can turn hope into opportunity and give more children access to
                      education.
                    </p>
                    <p>
                      Be the change you have always dreamed of being in the life of another child.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={() => setSlide(3)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-xs font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setJoinPromptOpen(true)}
                  className="inline-flex min-w-[168px] min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Continue →
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Post-Carousel Confirmation Popup ("Would you love to join the movement?" -> Yes / No) */}
      {joinPromptOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="join-prompt-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 text-center text-[#111111] shadow-2xl">
            <span className="inline-flex items-center rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#B45309]">
              Guinness World Records Movement
            </span>
            <h2 id="join-prompt-title" className="mt-4 text-2xl font-bold leading-tight text-[#111111]">
              Would you love to join the movement?
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#475569]">
              Help build 36 sustainable PET-bottle schools across Nigeria and unlock SlumFilms.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setJoinPromptOpen(false);
                  router.push('/register?confirmed=1');
                }}
                className="inline-flex w-full sm:w-auto min-w-[140px] min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-bold text-[#111111] transition hover:bg-[#E09200]"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setJoinPromptOpen(false)}
                className="inline-flex w-full sm:w-auto min-w-[140px] min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-6 text-sm font-semibold text-[#475569] transition hover:border-[#111111] hover:text-[#111111]"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
