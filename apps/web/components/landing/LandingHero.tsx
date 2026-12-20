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

      <div className="relative container flex min-h-[580px] lg:min-h-[650px] flex-col justify-center px-4 py-14 md:py-20">
        <div className="max-w-2xl">
          <h1 className="text-[2.5rem] sm:text-[3.5rem] lg:text-[4rem] leading-[1.06] font-extrabold tracking-[-0.025em] drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]">
            {renderFormattedHeadline(headline)}
          </h1>

          <p className="mt-4 max-w-lg text-base sm:text-lg leading-[1.6] font-normal text-white/85">
            {subtext}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3.5">
            <Link
              href="/guiness-world-record"
              className="inline-flex min-w-[176px] min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#F5A000] px-6 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Join the Guiness world record </span>
              <span aria-hidden="true">→</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                const target = document.getElementById('cnn-story-video');
                target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                window.dispatchEvent(new CustomEvent('slumart:play-story-video'));
              }}
              className="inline-flex min-w-[170px] min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/60 bg-black/35 px-6 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-white transition hover:border-[#CC0000] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
            >
              <span aria-hidden="true" className="text-xs text-[#CC0000]">▶</span>
              <span>Watch Our Story</span>
            </button>
          </div>
        </div>

        {/* Bottom controls beneath hero buttons */}
        <div className="relative mt-8 flex items-center justify-end gap-4">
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
    </section>
  );
}
