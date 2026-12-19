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

      {/* Restrained darkening layer strictly for white editorial typography legibility */}
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative container flex min-h-[580px] lg:min-h-[680px] flex-col justify-center py-20 md:py-24">
        <div className="max-w-xl">
          <p className="text-sm font-normal text-[#F5A000]">
            Creative culture · Digital stories · Community
          </p>

          <h1 className="mt-4 text-[34px] leading-[42px] sm:text-[42px] sm:leading-[50px] font-bold tracking-normal text-white">
            {lines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>

          <p className="mt-5 text-base leading-[30px] sm:leading-[34px] font-normal text-white/90">
            {subtext}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 py-2.5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
            >
              Join the movement
            </Link>
            <a
              href="#content"
              className="inline-flex min-w-[130px] min-h-[44px] items-center justify-center rounded-[4px] border border-white/75 bg-transparent px-6 py-2.5 text-sm font-normal text-white transition hover:border-[#F5A000] hover:text-[#F5A000]"
            >
              Explore content
            </a>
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
