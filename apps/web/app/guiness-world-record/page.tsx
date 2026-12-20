'use client';

import Link from 'next/link';
import { useState } from 'react';
import { BrandNav } from '@/components/BrandNav';

function PartnerMarksBand() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <img
        src="/slumart-ui/slumart-logo-dark-ink.png"
        alt="Slum Art Mentorship & Support"
        className="h-7 w-auto object-contain"
      />
      <img
        src="/slumart-ui/gwr-official-attempt.png"
        alt="Guinness World Records Official Attempt"
        className="h-7 w-auto object-contain"
      />
      <div className="inline-flex items-center gap-1 text-xs font-black tracking-tight text-[#111111]">
        <span>ANIMATION</span>
        <span className="rounded bg-[#F97316] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
          HUB
        </span>
      </div>
    </div>
  );
}

export default function GuinnessWorldRecordPage() {
  const [slide, setSlide] = useState<1 | 2 | 3 | 4>(1);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Donate" />

      <main className="container py-8 md:py-14">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_12px_36px_rgba(17,17,17,0.06)]">
          {/* Carousel Header & Step Dots */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#111111] px-6 py-4 text-white">
            <span className="text-xs font-semibold uppercase tracking-[0.04em] text-[#F5A000]">
              Slide {slide} of 4 · Guinness World Records Official Attempt
            </span>
            <div className="flex items-center gap-2">
              {([1, 2, 3, 4] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Slide ${n}`}
                  onClick={() => setSlide(n)}
                  className={`h-2 rounded-full transition-all ${
                    slide === n ? 'w-8 bg-[#F5A000]' : 'w-2.5 bg-white/30 hover:bg-white/60'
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
                  className="w-full h-auto object-cover"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] bg-white px-6 py-5 sm:px-8">
                <Link
                  href="/about"
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#CBD5E1] px-5 text-sm font-semibold text-[#111111] transition hover:border-[#111111]"
                >
                  Read Slum Art story
                </Link>
                <button
                  type="button"
                  onClick={() => setSlide(2)}
                  className="inline-flex min-w-[164px] min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-7 text-base font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* CAROUSEL 2: Meet Adetunwase (Replica of reference #3 with yellow-framed image #2) */}
          {slide === 2 && (
            <div>
              <div className="bg-white px-6 pt-8 pb-8 sm:px-12 sm:pt-10">
                <div className="mx-auto max-w-md text-center">
                  <h1 className="text-[2.1rem] sm:text-[2.85rem] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#111111]">
                    Meet Adetunwase
                  </h1>
                  <div className="mt-1 flex justify-end pr-2">
                    <svg viewBox="0 0 180 14" className="h-3.5 w-36 sm:w-44" aria-hidden="true">
                      <path d="M4 9 C60 2, 130 2, 174 6 C145 13, 62 12, 4 9 Z" fill="#FFA800" />
                    </svg>
                  </div>
                </div>

                <div className="mt-8 grid items-center gap-8 md:grid-cols-12">
                  {/* Left Yellow Framed Cutout Portrait */}
                  <div className="md:col-span-5 flex justify-center">
                    <div className="relative h-[250px] w-[235px] sm:h-[270px] sm:w-[250px] bg-[#FFA800] pt-4 px-2 flex items-end justify-center shadow-[9px_9px_0_#8B0000]">
                      <span
                        aria-hidden="true"
                        className="absolute -left-5 top-3 h-7 w-16 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -right-5 bottom-3 h-7 w-16 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                      />
                      <img
                        src="/slumart-ui/gwr/adetunwase-cutout.png"
                        alt="Adetunwase Adenle"
                        className="max-h-[235px] w-auto object-contain"
                      />
                    </div>
                  </div>

                  {/* Right Editorial Bio */}
                  <div className="md:col-span-7 space-y-6">
                    <p className="text-[15px] sm:text-[17px] leading-[1.6] text-[#111111]">
                      My name is <strong>Adetunwase Adenle</strong>, a 4x Guinness World Records
                      holder, artist, and art educator. Through Slum Art Foundation and Animation
                      Hub, I am on a mission to build 36 sustainable PET bottle schools across
                      Nigeria, transforming children&apos;s lives through creativity and education.
                    </p>
                    <PartnerMarksBand />
                  </div>
                </div>
              </div>

              {/* Earthy illustrated terrain strip matching reference */}
              <div className="relative h-8 w-full overflow-hidden bg-white">
                <svg
                  viewBox="0 0 1200 40"
                  preserveAspectRatio="none"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M0 18 Q120 4 240 16 T480 14 T720 18 T960 12 T1200 18 L1200 40 L0 40 Z"
                    fill="#9C4D22"
                  />
                  <path
                    d="M0 24 Q180 14 360 24 T720 22 T1080 26 L1200 24 L1200 40 L0 40 Z"
                    fill="#7A3614"
                  />
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] bg-white px-6 py-5 sm:px-8">
                <button
                  type="button"
                  onClick={() => setSlide(1)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] px-6 text-sm font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setSlide(3)}
                  className="inline-flex min-w-[164px] min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-7 text-base font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* CAROUSEL 3: Why are we doing this? (Replica of reference #5 with photo #4) */}
          {slide === 3 && (
            <div>
              <div className="grid md:grid-cols-12">
                {/* Left Golden Panel */}
                <div className="md:col-span-6 flex flex-col justify-between bg-[#FFA800] p-7 sm:p-10 text-[#111111]">
                  <div>
                    <h1 className="text-[2rem] sm:text-[2.6rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-white">
                      Why are we
                      <br />
                      doing this?
                    </h1>
                    <svg viewBox="0 0 120 10" className="mt-2 h-2.5 w-28" aria-hidden="true">
                      <path d="M2 7 C40 2, 85 2, 118 6 C85 8, 40 9, 2 7 Z" fill="#FFFFFF" />
                    </svg>

                    <div className="mt-5 relative pl-6 pr-2">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 -top-2 font-serif text-4xl font-black leading-none text-[#111111]"
                      >
                        “
                      </span>
                      <p className="text-[14px] sm:text-[15px] leading-[1.6] font-medium text-[#111111]">
                        As a fine art and animation teacher for over two decades, I realised that
                        many children in underserved communities, villages, and low-income families
                        lack access to quality education. This inspired us to build affordable,{' '}
                        <strong className="font-extrabold">sustainable PET bottle schools</strong>{' '}
                        and create an online learning platform to give more children access to
                        education, creativity, and digital skills, regardless of where they live.
                        <span
                          aria-hidden="true"
                          className="ml-1 inline-block align-bottom font-serif text-2xl font-black leading-none text-[#111111]"
                        >
                          ”
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-7">
                    <PartnerMarksBand />
                  </div>
                </div>

                {/* Right Full-Height PET Bottle School Photo */}
                <div className="md:col-span-6 min-h-[320px] sm:min-h-[460px] bg-[#111111]">
                  <img
                    src="/slumart-ui/gwr/slide-3-pet-school.jpg"
                    alt="Slum Art sustainable PET bottle school"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] bg-white px-6 py-5 sm:px-8">
                <button
                  type="button"
                  onClick={() => setSlide(2)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] px-6 text-sm font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setSlide(4)}
                  className="inline-flex min-w-[164px] min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-7 text-base font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* CAROUSEL 4: Why Should You Join Us? (Replica of reference #7 with profile cutout #6) */}
          {slide === 4 && (
            <div>
              <div className="grid md:grid-cols-12">
                {/* Left Yellow Profile Cutout with Arc Text Halo */}
                <div className="relative md:col-span-6 flex min-h-[370px] sm:min-h-[460px] items-end justify-center overflow-hidden bg-[#FFA800] px-4 pt-20">
                  {/* Curved white lettering arching cleanly outside Adetunwase's silhouette */}
                  <svg
                    viewBox="0 0 380 320"
                    className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-[350px] sm:w-[390px]"
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id="joinArcPath"
                        d="M 22,290 A 168,168 0 1,1 358,290"
                        fill="none"
                      />
                    </defs>
                    <text
                      fill="#FFFFFF"
                      fontSize="20"
                      fontWeight="900"
                      letterSpacing="1.2"
                    >
                      <textPath href="#joinArcPath" startOffset="50%" textAnchor="middle">
                        Adetunwase · Akanni · Adenle
                      </textPath>
                    </text>
                  </svg>

                  {/* Crimson + White sticker outline effect matching reference */}
                  <div className="relative z-10 flex items-end justify-center">
                    <img
                      src="/slumart-ui/gwr/adetunwase-profile.png"
                      alt="Adetunwase Akanni Adenle profile"
                      className="max-h-[295px] sm:max-h-[330px] w-auto object-contain [filter:drop-shadow(4px_0_0_#ffffff)_drop-shadow(-4px_0_0_#ffffff)_drop-shadow(0_-4px_0_#ffffff)_drop-shadow(9px_-4px_0_#8B0000)]"
                    />
                  </div>
                </div>

                {/* Right Crisp White Editorial Column */}
                <div className="md:col-span-6 flex flex-col justify-center bg-white p-7 sm:p-10 text-[#111111]">
                  <h1 className="text-[2rem] sm:text-[2.6rem] leading-[1.06] font-extrabold tracking-[-0.02em] text-[#111111]">
                    Why Should
                    <br />
                    You Join Us?
                  </h1>

                  <div className="mt-5 space-y-4 text-[15px] leading-[1.6] text-[#111111]">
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

                  <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs leading-5 text-[#475569]">
                    As part of our appreciation for your ₦1,000/month donation &amp; 3 invitations,
                    you receive <strong className="text-[#111111]">premium access to SlumFilms movies</strong>, where you can watch our content.
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] bg-white px-6 py-5 sm:px-8">
                <button
                  type="button"
                  onClick={() => setSlide(3)}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] px-6 text-sm font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                >
                  ← Back
                </button>
                <Link
                  href="/register?confirmed=1"
                  className="inline-flex min-w-[208px] min-h-[50px] items-center justify-center rounded-full bg-[#F5A000] px-7 text-base font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Donate &amp; Join →
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
