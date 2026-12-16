'use client';

import Image from 'next/image';
import { SlumArtLogo } from './SlumArtLogo';
import { JoinMovementModal } from '@/components/JoinMovementModal';

type BirdSpec = {
  x: string;
  y: string;
  s: number;
  r: number;
  delay: string;
  mobile?: boolean;
};

const BIRDS: BirdSpec[] = [
  // Upper-right soaring flock
  { x: '48%', y: '10%', s: 0.95, r: -10, delay: '0s', mobile: true },
  { x: '53%', y: '7%', s: 0.72, r: 8, delay: '0.4s' },
  { x: '56%', y: '15%', s: 0.88, r: -6, delay: '0.8s', mobile: true },
  { x: '61%', y: '11%', s: 0.8, r: 12, delay: '1.1s' },
  { x: '64%', y: '19%', s: 1.08, r: 6, delay: '0.2s', mobile: true },
  { x: '69%', y: '14%', s: 0.85, r: -8, delay: '1.5s' },
  { x: '73%', y: '22%', s: 0.92, r: -12, delay: '0.7s', mobile: true },
  { x: '77%', y: '16%', s: 0.78, r: 10, delay: '1.9s' },
  { x: '81%', y: '24%', s: 0.96, r: -5, delay: '0.5s', mobile: true },
  { x: '85%', y: '13%', s: 0.82, r: 14, delay: '1.3s' },
  { x: '89%', y: '19%', s: 1.0, r: -8, delay: '0.9s', mobile: true },
  { x: '93%', y: '11%', s: 0.76, r: 6, delay: '1.7s' },

  // Upper-left high birds
  { x: '12%', y: '15%', s: 0.78, r: 14, delay: '0.6s', mobile: true },
  { x: '19%', y: '12%', s: 0.9, r: -8, delay: '1.2s' },
  { x: '26%', y: '18%', s: 0.72, r: 10, delay: '0.3s', mobile: true },

  // Lower-left to center rising flock
  { x: '21%', y: '67%', s: 0.92, r: 10, delay: '0.5s' },
  { x: '26%', y: '74%', s: 1.02, r: 14, delay: '1.0s', mobile: true },
  { x: '31%', y: '63%', s: 0.85, r: -12, delay: '0.2s' },
  { x: '36%', y: '69%', s: 0.95, r: 8, delay: '1.4s', mobile: true },
  { x: '42%', y: '73%', s: 0.8, r: -6, delay: '0.8s' },
  { x: '49%', y: '71%', s: 0.76, r: 5, delay: '1.6s' },
  { x: '56%', y: '68%', s: 0.84, r: -10, delay: '0.4s', mobile: true },
  { x: '62%', y: '74%', s: 0.9, r: 9, delay: '1.1s' },
  { x: '69%', y: '66%', s: 0.78, r: -7, delay: '1.8s', mobile: true },
];

export function BrandBanner() {
  return (
    <section
      id="about"
      className="relative flex min-h-[76vh] flex-col items-center justify-center overflow-hidden bg-[#F4F2EC] pb-36 pt-14 text-[#111216] sm:min-h-[85vh] sm:pb-40 sm:pt-20"
      style={{
        backgroundImage:
          'radial-gradient(circle at 20% 25%, rgba(245,158,11,0.09), transparent 45%), radial-gradient(circle at 80% 70%, rgba(234,88,12,0.07), transparent 45%)',
      }}
    >
      <style jsx global>{`
        @keyframes sa-bird-float {
          0%, 100% { transform: translateY(0px) rotate(var(--r, 0deg)); }
          50% { transform: translateY(-6px) rotate(calc(var(--r, 0deg) + 4deg)); }
        }
        .sa-bird {
          animation: sa-bird-float 5.2s ease-in-out infinite;
          animation-delay: var(--d, 0s);
        }
      `}</style>

      {/* Flying silhouette birds across the sky */}
      {BIRDS.map((b, i) => (
        <svg
          key={i}
          aria-hidden="true"
          width={22 * b.s}
          height={16 * b.s}
          viewBox="0 0 24 18"
          fill="#262938"
          style={
            {
              left: b.x,
              top: b.y,
              '--r': `${b.r}deg`,
              '--d': b.delay,
            } as React.CSSProperties
          }
          className={`sa-bird pointer-events-none absolute opacity-85 ${
            b.mobile ? 'block' : 'hidden sm:block'
          }`}
        >
          <path d="M2 10L11 7L17 1L14 9L22 12L12 11L7 17L9 10L2 10Z" />
        </svg>
      ))}

      {/* Subtle golden sparkles */}
      <span className="pointer-events-none absolute left-[10%] top-[18%] h-1.5 w-1.5 rounded-full bg-amber-400/80" />
      <span className="pointer-events-none absolute right-[8%] top-[54%] h-2 w-2 rounded-full bg-amber-500/70" />
      <span className="pointer-events-none absolute left-[44%] top-[14%] h-1.5 w-1.5 rounded-full bg-amber-400/60" />

      {/* Real human hands rising out of the ocean wave Horizon */}
      <div className="pointer-events-none absolute -bottom-1 left-[0%] z-10 w-20 sm:bottom-2 sm:left-[3%] sm:w-28 md:left-[6%] md:w-36 lg:left-[8%] lg:w-44 xl:left-[12%] xl:w-48">
        <Image
          src="/slumart-ui/hand-left.png"
          alt="Raised human hand"
          width={284}
          height={534}
          priority
          sizes="(max-width: 640px) 80px, (max-width: 1024px) 144px, 192px"
          className="h-auto w-full select-none object-contain drop-shadow-[0_14px_22px_rgba(17,19,26,0.22)]"
        />
      </div>
      <div className="pointer-events-none absolute -bottom-1 right-[0%] z-10 w-20 sm:bottom-2 sm:right-[3%] sm:w-28 md:right-[6%] md:w-36 lg:right-[8%] lg:w-44 xl:right-[12%] xl:w-48">
        <Image
          src="/slumart-ui/hand-right.png"
          alt="Raised human hand"
          width={284}
          height={534}
          priority
          sizes="(max-width: 640px) 80px, (max-width: 1024px) 144px, 192px"
          className="h-auto w-full select-none object-contain drop-shadow-[0_14px_22px_rgba(17,19,26,0.22)]"
        />
      </div>

      {/* Central Slum Art emblem + Guinness World Record CTAs */}
      <div className="relative z-30 mx-auto flex w-full max-w-4xl flex-col items-center px-5 text-center sm:px-6">
        <div className="scale-90 sm:scale-100">
          <SlumArtLogo dark={false} size="lg" />
        </div>

        <div className="mt-8 flex w-full max-w-[330px] flex-col items-center justify-center gap-3 sm:mt-14 sm:max-w-none sm:flex-row sm:flex-wrap">
          <JoinMovementModal
            label="Join the Guinness World Record"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] px-6 py-3 text-sm font-extrabold text-[#111216] shadow-[0_14px_34px_rgba(234,88,12,0.32)] transition-transform hover:scale-[1.02] sm:w-auto sm:px-7"
          />
          <a
            href="#guinness-record"
            className="inline-flex min-h-[48px] w-full max-w-full items-center justify-center gap-2.5 rounded-full bg-[#11131A] py-2.5 pl-3 pr-3.5 text-xs font-semibold text-white shadow-[0_14px_34px_rgba(17,19,26,0.28)] transition-transform hover:scale-[1.02] sm:w-auto sm:text-sm"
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

      {/* Multi-layered ocean wave transition at the bottom of the hero */}
      <svg
        viewBox="0 0 1440 130"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-0 z-20 h-20 w-full sm:h-28 md:h-32"
      >
        {/* Back sea-spray translucent ocean swell */}
        <path
          d="M0,48 C180,96 340,10 540,46 C740,82 910,16 1120,52 C1280,78 1370,40 1440,34 L1440,130 L0,130 Z"
          fill="#1B2232"
          fillOpacity="0.28"
        />
        {/* Mid-depth ocean wave crest */}
        <path
          d="M0,66 C200,24 390,106 620,66 C850,26 1040,102 1260,64 C1350,48 1405,54 1440,60 L1440,130 L0,130 Z"
          fill="#121621"
          fillOpacity="0.65"
        />
        {/* Foreground deep navy crest merging seamlessly into ComicRecordSection (#0C0E14) */}
        <path
          d="M0,84 C160,118 320,52 500,82 C690,114 860,54 1060,86 C1220,112 1340,74 1440,82 L1440,130 L0,130 Z"
          fill="#0C0E14"
        />
      </svg>
    </section>
  );
}
