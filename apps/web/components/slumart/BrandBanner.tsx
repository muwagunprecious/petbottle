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
  dur: string;
  lane: 'a' | 'b';
  mobile?: boolean;
};

const BIRDS: BirdSpec[] = [
  // Upper-right soaring flock
  { x: '42%', y: '13%', s: 0.95, r: -10, delay: '0s', dur: '11s', lane: 'a', mobile: true },
  { x: '49%', y: '9%', s: 0.75, r: -6, delay: '-3.2s', dur: '13s', lane: 'b' },
  { x: '54%', y: '18%', s: 0.88, r: -8, delay: '-1.5s', dur: '10.5s', lane: 'a', mobile: true },
  { x: '60%', y: '12%', s: 0.82, r: 4, delay: '-5.4s', dur: '12s', lane: 'b' },
  { x: '64%', y: '21%', s: 1.08, r: -4, delay: '-2.1s', dur: '9.8s', lane: 'a', mobile: true },
  { x: '69%', y: '15%', s: 0.85, r: -9, delay: '-6.3s', dur: '11.5s', lane: 'b' },
  { x: '73%', y: '24%', s: 0.92, r: -12, delay: '-4.0s', dur: '10.2s', lane: 'a', mobile: true },
  { x: '78%', y: '17%', s: 0.78, r: 6, delay: '-7.1s', dur: '12.5s', lane: 'b' },
  { x: '82%', y: '25%', s: 0.96, r: -5, delay: '-1.1s', dur: '9.5s', lane: 'a', mobile: true },
  { x: '86%', y: '14%', s: 0.82, r: 10, delay: '-4.8s', dur: '11.8s', lane: 'b' },
  { x: '90%', y: '20%', s: 1.0, r: -8, delay: '-2.7s', dur: '10.8s', lane: 'a', mobile: true },
  { x: '16%', y: '26%', s: 0.76, r: -12, delay: '-5.5s', dur: '13.5s', lane: 'b' },

  // Upper-left crossing birds
  { x: '10%', y: '17%', s: 0.82, r: 8, delay: '-0.8s', dur: '12.2s', lane: 'a', mobile: true },
  { x: '20%', y: '13%', s: 0.9, r: -8, delay: '-4.2s', dur: '10.6s', lane: 'b' },
  { x: '28%', y: '20%', s: 0.74, r: 6, delay: '-2.9s', dur: '11.4s', lane: 'a', mobile: true },

  // Lower-left to center ascending flock
  { x: '18%', y: '70%', s: 0.92, r: -10, delay: '-1.4s', dur: '10.4s', lane: 'a' },
  { x: '24%', y: '76%', s: 1.02, r: -6, delay: '-3.6s', dur: '11.6s', lane: 'b', mobile: true },
  { x: '31%', y: '66%', s: 0.85, r: -14, delay: '-0.3s', dur: '9.6s', lane: 'a' },
  { x: '37%', y: '72%', s: 0.95, r: -8, delay: '-5.1s', dur: '12.0s', lane: 'b', mobile: true },
  { x: '43%', y: '76%', s: 0.8, r: -6, delay: '-2.4s', dur: '10.8s', lane: 'a' },
  { x: '50%', y: '74%', s: 0.76, r: -4, delay: '-6.0s', dur: '11.2s', lane: 'b' },
  { x: '57%', y: '70%', s: 0.84, r: -11, delay: '-1.8s', dur: '10.0s', lane: 'a', mobile: true },
  { x: '63%', y: '76%', s: 0.9, r: -5, delay: '-4.5s', dur: '11.8s', lane: 'b' },
  { x: '70%', y: '68%', s: 0.78, r: -9, delay: '-3.1s', dur: '10.6s', lane: 'a', mobile: true },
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
      {/* Moving silhouette birds soaring across the sky */}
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
              '--dur': b.dur,
            } as React.CSSProperties
          }
          className={`${b.lane === 'a' ? 'sa-bird-a' : 'sa-bird-b'} pointer-events-none absolute ${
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

      {/* Central Slum Art emblem + Join the Guinness World Record CTA */}
      <div className="relative z-30 mx-auto flex w-full max-w-4xl flex-col items-center px-5 text-center sm:px-6">
        <div className="scale-90 sm:scale-100">
          <SlumArtLogo dark={false} size="lg" />
        </div>

        <div className="mt-8 flex w-full max-w-[320px] items-center justify-center sm:mt-14 sm:max-w-none">
          <JoinMovementModal
            label="Join the Guinness World Record"
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] px-7 py-3 text-sm font-extrabold text-[#111216] shadow-[0_14px_34px_rgba(234,88,12,0.34)] transition-transform hover:scale-[1.02] sm:w-auto sm:px-9"
          />
        </div>
      </div>

      {/* Multi-layered ocean wave transition at the bottom of the hero */}
      <svg
        viewBox="0 0 1440 130"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px left-0 z-20 h-20 w-full sm:h-28 md:h-32"
      >
        <path
          d="M0,48 C180,96 340,10 540,46 C740,82 910,16 1120,52 C1280,78 1370,40 1440,34 L1440,130 L0,130 Z"
          fill="#1B2232"
          fillOpacity="0.28"
        />
        <path
          d="M0,66 C200,24 390,106 620,66 C850,26 1040,102 1260,64 C1350,48 1405,54 1440,60 L1440,130 L0,130 Z"
          fill="#121621"
          fillOpacity="0.65"
        />
        <path
          d="M0,84 C160,118 320,52 500,82 C690,114 860,54 1060,86 C1220,112 1340,74 1440,82 L1440,130 L0,130 Z"
          fill="#0C0E14"
        />
      </svg>
    </section>
  );
}
