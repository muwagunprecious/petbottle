'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface LandingHeroProps {
  headline: string;
  subtext: string;
  images: string[];
}

function renderFormattedHeadline(headline: string) {
  const normalized = headline.trim();
  if (normalized === 'Every Child Deserves the Chance to Become Great') {
    return (
      <>
        <span className="block text-white">Every Child Deserves</span>
        <span className="block text-white">the Chance to</span>
        <span className="block text-[#F5A000]">Become Great</span>
      </>
    );
  }
  const lines = normalized.split('\n').filter(Boolean);
  return lines.map((line, i) => (
    <span
      key={i}
      className={`block ${i === lines.length - 1 && lines.length > 1 ? 'text-[#F5A000]' : 'text-white'}`}
    >
      {line}
    </span>
  ));
}

export function LandingHero({ headline, subtext, images }: LandingHeroProps) {
  const slides = images.length > 0 ? images : ['/slumart-ui/pet-school-unveiling-1600.jpg'];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section className="relative min-h-[620px] lg:min-h-[700px] overflow-hidden bg-[#111111] text-white">
      {/* Time-interval rotating campaign photographs */}
      {slides.map((src, idx) => (
        <div
          key={`${src}-${idx}`}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            idx === activeIndex ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={src}
            alt={`Slum Art Foundation movement slide ${idx + 1}`}
            className="hero-glide-slow h-full w-full object-cover object-center"
          />
        </div>
      ))}

      {/* Directional contrast overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/25" />

      {/* Subtle bottom-left yellow accent ribbon matching layout */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 120"
        className="pointer-events-none absolute -bottom-2 -left-2 h-24 w-36 text-[#F5A000]"
        fill="currentColor"
      >
        <path d="M0 10C48 34 86 70 132 120H98C56 76 26 48 0 34V10Z" />
      </svg>

      <div className="relative container flex min-h-[620px] lg:min-h-[700px] flex-col justify-between px-4 py-14 md:py-20">
        <div className="max-w-2xl pt-4 md:pt-8">
          {/* Eyebrow pill matching screenshot */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white/90">
            <span className="h-2 w-2 rounded-full bg-[#F5A000]" />
            <span>Education &bull; Art &bull; Opportunity</span>
          </div>

          <h1 className="text-[2.5rem] sm:text-[3.5rem] lg:text-[4rem] leading-[1.06] font-extrabold tracking-[-0.025em] drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]">
            {renderFormattedHeadline(headline)}
          </h1>

          <p className="mt-5 max-w-lg text-base sm:text-lg leading-[1.6] font-normal text-white/85">
            {subtext}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href="/join-movement"
              className="inline-flex min-w-[176px] min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F5A000] px-6 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Join Our Mission</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/#collages"
              className="inline-flex min-w-[170px] min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/60 bg-black/35 px-6 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-white transition hover:border-[#F5A000] hover:text-[#F5A000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A000]"
            >
              <span aria-hidden="true" className="text-xs">▶</span>
              <span>Watch Our Story</span>
            </Link>
          </div>
        </div>

        {/* Bottom row: Nigerian icon beside 36 States + Official Attempt PNG logo */}
        <div className="relative mt-12 flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            <div className="flex items-center gap-3">
              {/* Nigerian Flag SVG Icon */}
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-11 shrink-0 overflow-hidden rounded-[4px] border border-white/30"
              >
                <svg viewBox="0 0 36 24" className="h-full w-full">
                  <rect width="12" height="24" x="0" fill="#008751" />
                  <rect width="12" height="24" x="12" fill="#FFFFFF" />
                  <rect width="12" height="24" x="24" fill="#008751" />
                </svg>
              </span>
              <div className="leading-tight">
                <p className="text-sm sm:text-base font-bold text-white">36 States</p>
                <p className="text-xs text-white/75">Across Nigeria</p>
              </div>
            </div>

            <div className="inline-flex items-center rounded-full bg-white/95 px-3.5 py-1.5 border border-white/80">
              <img
                src="/slumart-ui/gwr-official-attempt.png"
                alt="Official Attempt"
                className="h-8 w-auto object-contain"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#story"
              aria-label="Scroll down to story"
              className="hidden sm:inline-flex h-10 w-7 items-center justify-center rounded-full border border-white/45 text-xs text-white/85 transition hover:border-[#F5A000] hover:text-[#F5A000]"
            >
              ↓
            </a>

            {slides.length > 1 && (
              <div className="flex items-center gap-2">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Show slide ${idx + 1}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex ? 'w-8 bg-[#F5A000]' : 'w-3 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
