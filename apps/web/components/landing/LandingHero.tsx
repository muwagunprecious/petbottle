'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface LandingHeroProps {
  headline: string;
  subtext: string;
  images: string[];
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

  const lines = headline.split('\n').filter(Boolean);

  return (
    <section className="relative min-h-[580px] lg:min-h-[680px] overflow-hidden bg-[#111111] text-white">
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

      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/35" />

      <div className="relative container flex min-h-[580px] lg:min-h-[680px] flex-col justify-center px-4 py-20 md:py-24">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center rounded-full bg-white/95 px-4 py-2 border border-white/80">
            <img
              src="/slumart-ui/gwr-official-attempt.png"
              alt="Guinness World Records Official Attempt"
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </div>

          <h1 className="text-[2.25rem] sm:text-[3rem] leading-[1.1] font-bold tracking-[-0.02em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
            {lines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>

          <p className="mt-5 border-l-4 border-[#F5A000] pl-4 text-[1.125rem] sm:text-[1.375rem] leading-[1.5] font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
            {subtext}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/join-movement"
              className="inline-flex min-w-[164px] min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-6 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Join &amp; Donate
            </Link>
            <Link
              href="/about"
              className="inline-flex min-w-[138px] min-h-[48px] items-center justify-center rounded-full border border-white/80 bg-white/5 px-6 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-white transition hover:border-[#F5A000] hover:text-[#F5A000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A000]"
            >
              Read more
            </Link>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="mt-12 flex items-center gap-2">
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
    </section>
  );
}
