'use client';

import { SlumArtLogo } from './SlumArtLogo';

const BIRDS_TOP = [
  { x: '52%', y: '10%', s: 1.0, r: -8 },
  { x: '58%', y: '8%', s: 0.75, r: 6 },
  { x: '61%', y: '16%', s: 0.85, r: -4 },
  { x: '66%', y: '18%', s: 1.1, r: 8 },
  { x: '70%', y: '22%', s: 0.85, r: -10 },
  { x: '75%', y: '19%', s: 0.8, r: 4 },
  { x: '82%', y: '20%', s: 0.9, r: -6 },
  { x: '87%', y: '17%', s: 0.95, r: 10 },
];

const BIRDS_BOTTOM = [
  { x: '25%', y: '78%', s: 1.0, r: 12 },
  { x: '33%', y: '70%', s: 1.05, r: -12 },
  { x: '36%', y: '68%', s: 0.85, r: 8 },
  { x: '43%', y: '76%', s: 0.8, r: -6 },
  { x: '51%', y: '75%', s: 0.75, r: 5 },
  { x: '58%', y: '72%', s: 0.8, r: -8 },
];

export function BrandBanner() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#F4F2EC] pb-20 pt-14 text-[#111216] sm:pb-28 sm:pt-24"
      style={{
        backgroundImage:
          'radial-gradient(circle at 20% 25%, rgba(245,158,11,0.08), transparent 45%), radial-gradient(circle at 80% 70%, rgba(234,88,12,0.06), transparent 45%)',
      }}
    >
      {/* Decorative origami birds */}
      {[...BIRDS_TOP, ...BIRDS_BOTTOM].map((b, i) => (
        <svg
          key={i}
          aria-hidden="true"
          width={22 * b.s}
          height={16 * b.s}
          viewBox="0 0 24 18"
          fill="#262938"
          style={{ left: b.x, top: b.y, transform: `rotate(${b.r}deg)` }}
          className="pointer-events-none absolute hidden opacity-85 sm:block"
        >
          <path d="M2 10L11 7L17 1L14 9L22 12L12 11L7 17L9 10L2 10Z" />
        </svg>
      ))}

      {/* Subtle gold sparkles */}
      <span className="pointer-events-none absolute left-[10%] top-[16%] h-1.5 w-1.5 rounded-full bg-amber-400/70" />
      <span className="pointer-events-none absolute right-[8%] top-[56%] h-2 w-2 rounded-full bg-amber-500/60" />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
        <SlumArtLogo dark={false} size="lg" />

        <p className="mt-5 text-lg font-bold tracking-tight text-[#111216] sm:text-xl">
          Transforming Underserved Communities
        </p>
        <p className="mt-1 text-base font-semibold text-[#E8721D] sm:text-lg">
          Through sustainable Creative Art &amp; Education
        </p>

        <a
          href="#guinness-record"
          className="mt-10 inline-flex max-w-full items-center gap-2.5 rounded-full bg-[#11131A] py-2.5 pl-3 pr-2.5 text-xs font-semibold text-white shadow-[0_14px_34px_rgba(17,19,26,0.28)] transition-transform hover:scale-[1.02] sm:mt-14 sm:gap-3 sm:pl-3.5 sm:pr-3 sm:text-sm"
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1E3A8A] text-[9px] font-black text-white ring-2 ring-white/25 sm:h-7 sm:w-7 sm:text-[10px]">
            GWR
          </span>
          <span className="truncate">Be a Part of Guinness World Record</span>
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#F59E0B]/20 text-[#F59E0B] sm:h-7 sm:w-7">
            ↓
          </span>
        </a>
      </div>

      {/* Curved dark horizon transition into the comic section */}
      <svg
        viewBox="0 0 1440 70"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-12 w-full sm:h-16"
      >
        <path d="M0,18 Q720,76 1440,18 L1440,70 L0,70 Z" fill="#0C0E14" />
      </svg>
    </section>
  );
}
