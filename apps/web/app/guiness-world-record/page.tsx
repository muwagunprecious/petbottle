'use client';

import { useRouter } from 'next/navigation';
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
  const router = useRouter();
  const [slide, setSlide] = useState<1 | 2 | 3 | 4>(1);
  const [joinPromptOpen, setJoinPromptOpen] = useState(false);

  function goPrev() {
    if (slide > 1) {
      setSlide((s) => (s - 1) as 1 | 2 | 3 | 4);
    }
  }

  function goNext() {
    if (slide < 4) {
      setSlide((s) => (s + 1) as 1 | 2 | 3 | 4);
    } else {
      setJoinPromptOpen(true);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Donate" />

      {/* Full-Width Frameless Carousel Stage with Side Arrows */}
      <main className="relative flex-1 w-full overflow-hidden flex flex-col justify-between bg-white">
        {/* Top Floating Progress Indicator */}
        <div className="pointer-events-none absolute top-4 left-0 right-0 z-30 flex items-center justify-center">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#111111]/85 px-4 py-1.5 backdrop-blur-sm">
            <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#F5A000]">
              Slide {slide} of 4
            </span>
            <div className="flex items-center gap-1.5">
              {([1, 2, 3, 4] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Slide ${n}`}
                  onClick={() => setSlide(n)}
                  className={`h-2 rounded-full transition-all ${
                    slide === n ? 'w-6 bg-[#F5A000]' : 'w-2 bg-white/40 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Left Side Back Arrow */}
        {slide > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="fixed left-2.5 sm:left-5 top-1/2 -translate-y-1/2 z-40 flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-[#F5A000] bg-[#111111] text-lg sm:text-2xl font-black text-[#F5A000] shadow-xl transition hover:scale-105 hover:bg-[#F5A000] hover:text-[#111111]"
          >
            ←
          </button>
        )}

        {/* Right Side Next Arrow */}
        <button
          type="button"
          onClick={goNext}
          aria-label={slide === 4 ? 'Continue' : 'Next slide'}
          className="fixed right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-40 flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-[#F5A000] bg-[#111111] text-lg sm:text-2xl font-black text-[#F5A000] shadow-xl transition hover:scale-105 hover:bg-[#F5A000] hover:text-[#111111]"
        >
          →
        </button>

        {/* SLIDE 1: Full-Width Comic Cover Hero */}
        {slide === 1 && (
          <div className="flex flex-1 w-full items-center justify-center bg-[#FFA800]">
            <img
              src="/slumart-ui/gwr/slide-1-cover.jpg"
              alt="Guinness World Records Official Attempt: Largest Collaborative Comic Book by Adetunwase Adenle"
              className="max-h-[calc(100vh-76px)] w-full object-contain sm:object-cover object-center"
            />
          </div>
        )}

        {/* SLIDE 2: Meet Adetunwase (Full-Screen Frameless) */}
        {slide === 2 && (
          <div className="flex flex-1 flex-col justify-between bg-white pt-16">
            <div className="mx-auto my-auto w-full max-w-6xl px-14 sm:px-20 lg:px-24 py-8">
              <div className="mx-auto max-w-md text-center">
                <h1 className="text-[2rem] sm:text-[3rem] leading-[1.06] font-extrabold tracking-[-0.03em] text-[#111111]">
                  Meet Adetunwase
                </h1>
                <div className="mt-1.5 flex justify-end pr-4">
                  <svg viewBox="0 0 180 14" className="h-3.5 w-36 sm:w-44" aria-hidden="true">
                    <path d="M4 9 C60 2, 130 2, 174 6 C145 13, 62 12, 4 9 Z" fill="#FFA800" />
                  </svg>
                </div>
              </div>

              <div className="mt-10 grid items-center gap-10 md:grid-cols-12">
                <div className="md:col-span-5 flex justify-center">
                  <div className="relative h-[250px] w-[235px] sm:h-[300px] sm:w-[280px] bg-[#FFA800] pt-4 px-3 flex items-end justify-center shadow-[10px_10px_0_#8B0000]">
                    <span
                      aria-hidden="true"
                      className="absolute -left-5 top-3 h-6 w-16 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-5 bottom-3 h-6 w-16 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                    />
                    <img
                      src="/slumart-ui/gwr/adetunwase-cutout.png"
                      alt="Adetunwase Adenle"
                      className="max-h-[265px] w-auto object-contain"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 space-y-6">
                  <p className="text-base sm:text-lg leading-[1.65] text-[#111111]">
                    My name is <strong>Adetunwase Adenle</strong>, a 4x Guinness World Records
                    holder, artist, and art educator. Through Slum Art Foundation and Animation
                    Hub, I am on a mission to build 36 sustainable PET bottle schools across
                    Nigeria, transforming children&apos;s lives through creativity and education.
                  </p>
                  <PartnerMarksBand />
                </div>
              </div>
            </div>

            <div className="relative h-8 w-full overflow-hidden bg-white">
              <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
                <path d="M0 18 Q120 4 240 16 T480 14 T720 18 T960 12 T1200 18 L1200 40 L0 40 Z" fill="#9C4D22" />
                <path d="M0 24 Q180 14 360 24 T720 22 T1080 26 L1200 24 L1200 40 L0 40 Z" fill="#7A3614" />
              </svg>
            </div>
          </div>
        )}

        {/* SLIDE 3: Why are we doing this? (Full-Screen Frameless) */}
        {slide === 3 && (
          <div className="grid flex-1 w-full md:grid-cols-12 min-h-[calc(100vh-76px)]">
            <div className="md:col-span-6 flex flex-col justify-between bg-[#FFA800] pl-14 pr-8 sm:pl-24 sm:pr-12 pt-20 pb-12 text-[#111111]">
              <div className="my-auto max-w-xl">
                <h1 className="text-[2.1rem] sm:text-[2.85rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-white">
                  Why are we
                  <br />
                  doing this?
                </h1>
                <svg viewBox="0 0 120 10" className="mt-2 h-2.5 w-28" aria-hidden="true">
                  <path d="M2 7 C40 2, 85 2, 118 6 C85 8, 40 9, 2 7 Z" fill="#FFFFFF" />
                </svg>

                <div className="mt-6 relative pl-6 pr-2">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 -top-2 font-serif text-4xl font-black leading-none text-[#111111]"
                  >
                    “
                  </span>
                  <p className="text-base sm:text-lg leading-[1.65] font-medium text-[#111111]">
                    As a fine art and animation teacher for over two decades, I realised that many
                    children in underserved communities, villages, and low-income families lack
                    access to quality education. This inspired us to build affordable,{' '}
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

              <div className="mt-8">
                <PartnerMarksBand />
              </div>
            </div>

            <div className="md:col-span-6 min-h-[320px] bg-[#111111]">
              <img
                src="/slumart-ui/gwr/slide-3-pet-school.jpg"
                alt="Slum Art sustainable PET bottle school"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        )}

        {/* SLIDE 4: Why Should You Join Us? (Full-Screen Frameless) */}
        {slide === 4 && (
          <div className="grid flex-1 w-full md:grid-cols-12 min-h-[calc(100vh-76px)]">
            <div className="relative md:col-span-6 flex min-h-[360px] items-end justify-center overflow-hidden bg-[#FFA800] px-14 sm:px-20 pt-20">
              <svg
                viewBox="0 0 380 320"
                className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-[310px] sm:w-[370px]"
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
                  className="max-h-[340px] sm:max-h-[420px] w-auto object-contain [filter:drop-shadow(5px_0_0_#ffffff)_drop-shadow(-5px_0_0_#ffffff)_drop-shadow(0_-5px_0_#ffffff)_drop-shadow(10px_-5px_0_#8B0000)]"
                />
              </div>
            </div>

            <div className="md:col-span-6 flex flex-col justify-center bg-white pl-14 pr-14 sm:pl-14 sm:pr-24 py-16 text-[#111111]">
              <div className="max-w-lg">
                <h1 className="text-[2.1rem] sm:text-[2.9rem] leading-[1.06] font-extrabold tracking-[-0.02em] text-[#111111]">
                  Why Should{' '}
                  <br />
                  You Join Us?
                </h1>

                <div className="mt-6 space-y-4 text-base sm:text-lg leading-[1.65] text-[#111111]">
                  <p>
                    We cannot do this alone. We need your voice, your action, and your impact to
                    build a brighter future for the next generation.
                  </p>
                  <p>
                    Together, we can turn hope into opportunity and give more children access to
                    education.
                  </p>
                  <p className="font-semibold">
                    Be the change you have always dreamed of being in the life of another child.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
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
