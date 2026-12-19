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
    <section className="relative min-h-[620px] lg:min-h-[700px] overflow-hidden bg-[#092C2F] text-white">
      {/* Gliding authentic photography layers */}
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

      {/* Subtle directional gradient strictly for high typography contrast */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#092C2F]/95 via-[#092C2F]/75 to-[#092C2F]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#092C2F] via-transparent to-transparent" />

      <div className="relative container flex min-h-[620px] lg:min-h-[700px] flex-col justify-end py-16 md:py-24">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#09C9AC]/45 bg-[#103F42]/80 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#39E3C5] backdrop-blur-sm">
            CREATIVE CULTURE · DIGITAL STORIES · COMMUNITY
          </span>

          <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight text-white">
            {lines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>

          <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-white/85">
            {subtext}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-[#09C9AC] px-7 py-4 text-sm font-bold uppercase tracking-wide text-[#092C2F] shadow-lg shadow-[#09C9AC]/20 transition hover:bg-[#39E3C5]"
            >
              JOIN THE MOVEMENT
            </Link>
            <a
              href="#content"
              className="rounded-xl border border-white/30 bg-[#103F42]/70 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white backdrop-blur-sm transition hover:border-[#39E3C5] hover:text-[#39E3C5]"
            >
              EXPLORE THE CONTENT
            </a>
          </div>
        </div>

        {/* Minimalist gallery indicator pills */}
        {slides.length > 1 && (
          <div className="mt-10 flex items-center gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Show slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIndex ? 'w-10 bg-[#09C9AC]' : 'w-4 bg-white/30 hover:bg-white/55'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
