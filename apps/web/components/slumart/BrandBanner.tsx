'use client';

import { SlumArtLogo } from './SlumArtLogo';
import { JoinMovementModal } from '@/components/JoinMovementModal';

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
  { x: '25%', y: '76%', s: 1.0, r: 12 },
  { x: '33%', y: '68%', s: 1.05, r: -12 },
  { x: '36%', y: '66%', s: 0.85, r: 8 },
  { x: '43%', y: '74%', s: 0.8, r: -6 },
  { x: '51%', y: '73%', s: 0.75, r: 5 },
  { x: '58%', y: '70%', s: 0.8, r: -8 },
];

function RaisedArm({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 180 420"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_14px_24px_rgba(17,19,26,0.18)] ${
        flip ? '-scale-x-100' : ''
      }`}
    >
      <defs>
        <linearGradient id={`skin-${flip ? 'r' : 'l'}`} x1="60" y1="20" x2="120" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8C583E" />
          <stop offset="55%" stopColor="#6D412C" />
          <stop offset="100%" stopColor="#522E1E" />
        </linearGradient>
        <linearGradient id={`sleeve-${flip ? 'r' : 'l'}`} x1="40" y1="210" x2="140" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B2A4A" />
          <stop offset="100%" stopColor="#0E172A" />
        </linearGradient>
      </defs>
      {/* Open raised hand */}
      <path
        d="M84 195
           C76 175 68 158 63 142
           C56 121 44 102 41 92
           C39 85 46 80 51 86
           C58 94 64 110 70 120
           C69 102 64 72 64 56
           C64 48 73 46 76 54
           C80 68 83 96 86 112
           C87 92 87 54 89 40
           C90 32 100 32 101 41
           C102 58 101 92 101 112
           C105 94 111 64 115 50
           C117 42 126 44 125 53
           C123 70 116 102 114 120
           C123 108 137 94 146 88
           C153 84 159 91 153 98
           C143 111 128 134 122 152
           C118 166 114 182 113 198 Z"
        fill={`url(#skin-${flip ? 'r' : 'l'})`}
      />
      {/* Ribbed dark navy cuff */}
      <path
        d="M66 196 L124 206 L116 254 L56 244 Z"
        fill="#15223D"
      />
      <g stroke="#243860" strokeWidth="2.5" strokeLinecap="round" opacity="0.65">
        <line x1="74" y1="202" x2="66" y2="244" />
        <line x1="86" y1="204" x2="78" y2="246" />
        <line x1="98" y1="206" x2="90" y2="248" />
        <line x1="110" y1="208" x2="102" y2="250" />
      </g>
      {/* Forearm sleeve descending into horizon */}
      <path
        d="M56 242 L116 252 L92 420 L24 420 Z"
        fill={`url(#sleeve-${flip ? 'r' : 'l'})`}
      />
    </svg>
  );
}

export function BrandBanner() {
  return (
    <section
      id="about"
      className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden bg-[#F4F2EC] pb-24 pt-16 text-[#111216] sm:min-h-[85vh] sm:pb-28 sm:pt-20"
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

      {/* Two raised arms framing the central slum art emblem */}
      <div className="pointer-events-none absolute bottom-0 left-[6%] z-10 hidden w-28 md:block lg:left-[14%] lg:w-36 xl:left-[18%] xl:w-40">
        <RaisedArm />
      </div>
      <div className="pointer-events-none absolute bottom-0 right-[6%] z-10 hidden w-28 md:block lg:right-[14%] lg:w-36 xl:right-[18%] xl:w-40">
        <RaisedArm flip />
      </div>

      <div className="relative z-20 mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#111216]/15 bg-white/80 px-4 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#111216] shadow-sm">
          <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
          36 STATES · 1 MOVEMENT · A BOOK. A BOTTLE. A WORLD RECORD.
        </span>

        <SlumArtLogo dark={false} size="lg" />

        <p className="mt-5 text-lg font-bold tracking-tight text-[#111216] sm:text-xl">
          Transforming Underserved Communities
        </p>
        <p className="mt-1 text-base font-semibold text-[#E8721D] sm:text-lg">
          Through sustainable Creative Art &amp; Education
        </p>

        <p className="mt-4 max-w-xl text-sm leading-6 text-[#111216]/75 sm:text-base sm:leading-7">
          A Guinness World Records comic-book campaign where recycled PET bottles become classrooms,
          stories reach families, and creativity moves across Nigeria. Support the 12-month movement
          from <strong className="text-[#111216]">₦1,000/month</strong>.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10">
          <JoinMovementModal
            label="Join the Guinness World Record"
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] px-7 py-3 text-sm font-extrabold text-[#111216] shadow-[0_14px_34px_rgba(234,88,12,0.32)] transition-transform hover:scale-[1.02]"
          />
          <a
            href="#guinness-record"
            className="inline-flex min-h-[48px] max-w-full items-center gap-2.5 rounded-full bg-[#11131A] py-2.5 pl-3 pr-3.5 text-xs font-semibold text-white shadow-[0_14px_34px_rgba(17,19,26,0.28)] transition-transform hover:scale-[1.02] sm:text-sm"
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
      </div>

      {/* Curved dark horizon transition into the comic section */}
      <svg
        viewBox="0 0 1440 70"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-20 h-12 w-full sm:h-16"
      >
        <path d="M0,18 Q720,76 1440,18 L1440,70 L0,70 Z" fill="#0C0E14" />
      </svg>
    </section>
  );
}
