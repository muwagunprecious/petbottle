'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';
import { MovementProgressBar } from '@/components/MovementProgressBar';

const SLIDE_META: Record<1 | 2 | 3 | 4, { label: string; percent: number }> = {
  1: { label: 'Slide 1 of 4 · Campaign Story', percent: 11 },
  2: { label: 'Slide 2 of 4 · Meet Adetunwase', percent: 22 },
  3: { label: 'Slide 3 of 4 · Why We Do This', percent: 33 },
  4: { label: 'Slide 4 of 4 · Why Join Us', percent: 44 },
};

const WHATSAPP_DM_URL =
  'https://wa.me/2347052075263?text=' +
  encodeURIComponent(
    "Hello Slum Art Foundation! Let's talk about the Guinness World Records project."
  );

function PartnerMarksBand({ large = false }: { large?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <img
        src="/slumart-ui/slumart-logo-dark-ink.png"
        alt="Slum Art Mentorship & Support"
        className={large ? 'h-11 sm:h-14 w-auto object-contain' : 'h-7 w-auto object-contain'}
      />
      <img
        src="/slumart-ui/gwr-official-attempt.png"
        alt="Guinness World Records Official Attempt"
        className={large ? 'h-11 sm:h-14 w-auto object-contain' : 'h-7 w-auto object-contain'}
      />
      <div
        className={`inline-flex items-center gap-1.5 font-black tracking-tight text-[#111111] ${
          large ? 'text-sm sm:text-base' : 'text-xs'
        }`}
      >
        <span>ANIMATION</span>
        <span
          className={`rounded bg-[#F97316] font-extrabold text-white ${
            large ? 'px-2 py-0.5 text-xs sm:text-sm' : 'px-1.5 py-0.5 text-[10px]'
          }`}
        >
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
  const [declinedToWhatsApp, setDeclinedToWhatsApp] = useState(false);

  function goPrev() {
    if (slide > 1) {
      setSlide((s) => (s - 1) as 1 | 2 | 3 | 4);
    }
  }

  function goNext() {
    if (slide < 4) {
      setSlide((s) => (s + 1) as 1 | 2 | 3 | 4);
    } else {
      setDeclinedToWhatsApp(false);
      setJoinPromptOpen(true);
    }
  }

  useEffect(() => {
    // Preload slides 2-4 images in background so slide transitions are instantaneous
    const preloadUrls = [
      '/slumart-ui/gwr/adetunwase-cutout.png',
      '/slumart-ui/gwr/slide-3-pet-school.jpg',
      '/slumart-ui/gwr/adetunwase-profile.png',
      '/slumart-ui/slumart-logo-dark-ink.png',
      '/slumart-ui/gwr-official-attempt.png',
    ];
    for (const src of preloadUrls) {
      const img = new window.Image();
      img.src = src;
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (joinPromptOpen) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide, joinPromptOpen]);

  function handleNoClick() {
    setDeclinedToWhatsApp(true);
    setTimeout(() => {
      window.location.assign(WHATSAPP_DM_URL);
    }, 900);
  }

  return (
    <div className="min-h-[100dvh] md:h-[100dvh] md:overflow-hidden flex flex-col bg-white text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Donate" />

      {/* Full-Screen Frameless Carousel Stage (fills remaining viewport width & height, zero scroll) */}
      <main className="relative flex-1 min-h-0 w-full flex flex-col bg-white overflow-x-hidden md:overflow-hidden">
        {/* Progress Bar from Carousel down to Referral */}
        <div className="w-full shrink-0 border-b border-[#E2E8F0] bg-white px-3 sm:px-6 py-2">
          <MovementProgressBar
            currentStage="story"
            percent={joinPromptOpen ? 50 : SLIDE_META[slide].percent}
            stepLabel={joinPromptOpen ? 'Ready to Join Movement' : SLIDE_META[slide].label}
            slideJump={{
              total: 4,
              current: slide,
              onSelect: (n) => setSlide(n as 1 | 2 | 3 | 4),
            }}
            compact
          />
        </div>

        {/* Left Side Back Arrow */}
        {slide > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="fixed bottom-3 left-3 z-40 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F5A000] bg-[#111111] text-xl font-black text-[#F5A000] shadow-xl transition active:scale-95 md:bottom-auto md:left-5 md:top-1/2 md:h-14 md:w-14 md:-translate-y-1/2 md:text-2xl md:hover:scale-105 md:hover:bg-[#F5A000] md:hover:text-[#111111]"
          >
            ←
          </button>
        )}

        {/* Right Side Next Arrow */}
        <button
          type="button"
          onClick={goNext}
          aria-label={slide === 4 ? 'Continue' : 'Next slide'}
          className="fixed bottom-3 right-3 z-40 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F5A000] bg-[#111111] text-xl font-black text-[#F5A000] shadow-xl transition active:scale-95 md:bottom-auto md:right-5 md:top-1/2 md:h-14 md:w-14 md:-translate-y-1/2 md:text-2xl md:hover:scale-105 md:hover:bg-[#F5A000] md:hover:text-[#111111]"
        >
          →
        </button>

        {/* SLIDE 1: Unstretched Full-Screen Stage (image-matched backdrop + crisp 4:3 cover, zero scroll) */}
        {slide === 1 && (
          <div className="relative h-[62dvh] w-full min-h-[390px] flex items-center justify-center overflow-hidden bg-[#111111] md:flex-1 md:h-auto md:min-h-0">
            <img
              src="/slumart-ui/gwr/slide-1-cover.jpg"
              alt=""
              aria-hidden="true"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-90"
            />
            <img
              src="/slumart-ui/gwr/slide-1-cover.jpg"
              alt="Guinness World Records Official Attempt: Largest Collaborative Comic Book by Adetunwase Adenle"
              fetchPriority="high"
              decoding="async"
              className="relative z-10 h-full w-auto max-w-full max-h-full object-contain shadow-2xl"
            />
          </div>
        )}

        {/* SLIDE 2: Meet Adetunwase (Heading directly above bio text) */}
        {slide === 2 && (
          <div className="w-full flex flex-col justify-between bg-white md:flex-1 md:min-h-0 md:overflow-hidden">
            <div className="mx-auto w-full max-w-7xl px-5 py-5 sm:px-14 sm:py-6 lg:px-20 flex items-center md:flex-1 md:min-h-0">
              <div className="w-full grid items-center gap-6 pb-16 sm:gap-10 sm:pb-10 md:grid-cols-12 md:pb-0">
                <div className="md:col-span-5 flex justify-center">
                  <div className="relative h-[210px] w-[200px] sm:h-[310px] sm:w-[295px] lg:h-[360px] lg:w-[335px] bg-[#FFA800] pt-4 px-3 flex items-end justify-center shadow-[8px_8px_0_#8B0000] sm:shadow-[12px_12px_0_#8B0000]">
                    <span
                      aria-hidden="true"
                      className="absolute -left-5 top-3 h-7 w-18 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-5 bottom-3 h-7 w-18 -rotate-[34deg] border border-[#D4C7A9] bg-[#EAE0C8]/90 shadow-sm"
                    />
                    <img
                      src="/slumart-ui/gwr/adetunwase-cutout.png"
                      alt="Adetunwase Adenle"
                      decoding="async"
                      className="max-h-[90%] w-auto object-contain"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 space-y-4 sm:space-y-5">
                  <div>
                    <h1 className="text-[2rem] sm:text-[3rem] lg:text-[3.45rem] leading-[1.03] font-extrabold tracking-[-0.03em] text-[#111111]">
                      Meet Adetunwase
                    </h1>
                    <div className="mt-1.5">
                      <svg viewBox="0 0 180 14" className="h-3 sm:h-3.5 w-40 sm:w-52" aria-hidden="true">
                        <path d="M4 9 C60 2, 130 2, 174 6 C145 13, 62 12, 4 9 Z" fill="#FFA800" />
                      </svg>
                    </div>
                  </div>

                  <p className="text-sm sm:text-lg lg:text-[1.32rem] leading-[1.55] text-[#111111]">
                    My name is <strong>Adetunwase Adenle</strong>, a 4x Guinness World Records
                    holder, artist, and art educator. Through Slum Art Foundation and Animation
                    Hub, I am on a mission to build 36 sustainable PET bottle schools across
                    Nigeria, transforming children&apos;s lives through creativity and education.
                  </p>
                  <PartnerMarksBand large />
                </div>
              </div>
            </div>

            <div className="relative h-7 sm:h-10 w-full overflow-hidden bg-white shrink-0">
              <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
                <path d="M0 18 Q120 4 240 16 T480 14 T720 18 T960 12 T1200 18 L1200 40 L0 40 Z" fill="#9C4D22" />
                <path d="M0 24 Q180 14 360 24 T720 22 T1080 26 L1200 24 L1200 40 L0 40 Z" fill="#7A3614" />
              </svg>
            </div>
          </div>
        )}

        {/* SLIDE 3: Why are we doing this? (Full-Screen Edge-to-Edge Split, Zero Scroll) */}
        {slide === 3 && (
          <div className="grid w-full md:flex-1 md:min-h-0 md:grid-cols-12 md:overflow-hidden">
            <div className="md:col-span-6 flex flex-col justify-between bg-[#FFA800] px-5 py-7 sm:px-16 lg:px-20 sm:py-8 text-[#111111] md:overflow-hidden">
              <div>
                <h1 className="text-[1.75rem] sm:text-[2.7rem] lg:text-[3.2rem] leading-[1.04] font-extrabold tracking-[-0.02em] text-white">
                  Why are we
                  <br />
                  doing this?
                </h1>
                <svg viewBox="0 0 120 10" className="mt-2 h-2.5 w-28" aria-hidden="true">
                  <path d="M2 7 C40 2, 85 2, 118 6 C85 8, 40 9, 2 7 Z" fill="#FFFFFF" />
                </svg>

                <div className="mt-4 sm:mt-5 relative pl-5 pr-1 sm:pl-6 sm:pr-2">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 -top-2 font-serif text-4xl font-black leading-none text-[#111111]"
                  >
                    “
                  </span>
                  <p className="text-sm sm:text-base lg:text-[1.16rem] leading-[1.55] font-medium text-[#111111]">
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

              <div className="mt-4 pt-2 shrink-0">
                <PartnerMarksBand />
              </div>
            </div>

            <div className="md:col-span-6 h-[220px] sm:h-[280px] md:h-full bg-[#111111]">
              <img
                src="/slumart-ui/gwr/slide-3-pet-school.jpg"
                alt="Slum Art sustainable PET bottle school"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        )}

        {/* SLIDE 4: Why Should You Join Us? (Full-Screen Edge-to-Edge Split, Zero Scroll) */}
        {slide === 4 && (
          <div className="grid w-full pb-16 md:flex-1 md:min-h-0 md:grid-cols-12 md:overflow-hidden md:pb-0">
            <div className="relative md:col-span-6 flex h-[280px] sm:h-[350px] md:h-full items-end justify-center overflow-hidden bg-[#FFA800] px-6 pt-12">
              <svg
                viewBox="0 0 380 320"
                className="pointer-events-none absolute inset-x-0 top-4 sm:top-8 mx-auto w-[280px] sm:w-[360px] lg:w-[400px]"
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

              <div className="relative z-10 flex h-full max-h-[82%] items-end justify-center">
                <img
                  src="/slumart-ui/gwr/adetunwase-profile.png"
                  alt="Adetunwase Akanni Adenle profile"
                  className="max-h-full w-auto object-contain [filter:drop-shadow(5px_0_0_#ffffff)_drop-shadow(-5px_0_0_#ffffff)_drop-shadow(0_-5px_0_#ffffff)_drop-shadow(10px_-5px_0_#8B0000)]"
                />
              </div>
            </div>

            <div className="md:col-span-6 flex flex-col justify-center bg-white px-5 sm:px-16 lg:px-20 py-7 text-[#111111]">
              <h1 className="text-[1.95rem] sm:text-[2.85rem] lg:text-[3.2rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-[#111111]">
                Why Should{' '}
                <br />
                You Join Us?
              </h1>

              <div className="mt-5 space-y-4 text-sm sm:text-base lg:text-[1.18rem] leading-[1.65] text-[#111111]">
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
        )}
      </main>

      {/* Post-Carousel Confirmation Popup */}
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

            {!declinedToWhatsApp ? (
              <>
                <h2
                  id="join-prompt-title"
                  className="mt-4 text-2xl font-bold leading-tight text-[#111111]"
                >
                  Would you love to be part of the Guinness World Record?
                </h2>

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
                    onClick={handleNoClick}
                    className="inline-flex w-full sm:w-auto min-w-[140px] min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-6 text-sm font-semibold text-[#475569] transition hover:border-[#111111] hover:text-[#111111]"
                  >
                    No
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2
                  id="join-prompt-title"
                  className="mt-4 text-2xl font-bold leading-tight text-[#111111]"
                >
                  Let&apos;s talk about it on WhatsApp
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#475569]">
                  Redirecting you to our WhatsApp DM (+234 705 207 5263)...
                </p>

                <div className="mt-6">
                  <a
                    href={WHATSAPP_DM_URL}
                    className="inline-flex w-full min-h-[46px] items-center justify-center rounded-full bg-[#16A34A] px-6 text-sm font-bold text-white transition hover:bg-[#15803D]"
                  >
                    Chat on WhatsApp →
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
