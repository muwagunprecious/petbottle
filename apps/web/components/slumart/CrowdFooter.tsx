'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SlumArtLogo } from './SlumArtLogo';

type CrowdSpec = {
  src: string;
  ml: string;
  bob: string;
  size: string;
  phoneVariant: 0 | 1 | 2;
  shootLabel?: string;
  shootDelay?: string;
};

const CROWD_MEMBERS: CrowdSpec[] = [
  { src: '/slumart-ui/peeps/peep-1.svg', ml: '0px', bob: 'sa-bob-a', size: 'h-[112px] sm:h-[168px] md:h-[185px]', phoneVariant: 0, shootLabel: '+$2', shootDelay: '0s' },
  { src: '/slumart-ui/peeps/peep-2.svg', ml: '-18px', bob: 'sa-bob-b', size: 'h-[118px] sm:h-[176px] md:h-[195px]', phoneVariant: 1 },
  { src: '/slumart-ui/peeps/peep-3.svg', ml: '-16px', bob: 'sa-bob-a', size: 'h-[114px] sm:h-[170px] md:h-[188px]', phoneVariant: 2, shootLabel: '+$5', shootDelay: '1.1s' },
  { src: '/slumart-ui/peeps/peep-4.svg', ml: '-14px', bob: 'sa-bob-b', size: 'h-[116px] sm:h-[174px] md:h-[192px]', phoneVariant: 0, shootLabel: '+$2', shootDelay: '2.0s' },
  { src: '/slumart-ui/peeps/peep-5.svg', ml: '18px', bob: 'sa-bob-a', size: 'h-[115px] sm:h-[172px] md:h-[190px]', phoneVariant: 1, shootLabel: '+$10', shootDelay: '0.5s' },
  { src: '/slumart-ui/peeps/peep-6.svg', ml: '-10px', bob: 'sa-bob-b', size: 'h-[118px] sm:h-[176px] md:h-[194px]', phoneVariant: 2, shootLabel: '+$2', shootDelay: '1.6s' },
  { src: '/slumart-ui/peeps/peep-7.svg', ml: '-8px', bob: 'sa-bob-a', size: 'h-[113px] sm:h-[168px] md:h-[186px]', phoneVariant: 0 },
  { src: '/slumart-ui/peeps/peep-8.svg', ml: '20px', bob: 'sa-bob-b', size: 'h-[118px] sm:h-[176px] md:h-[194px]', phoneVariant: 1, shootLabel: '+$2', shootDelay: '0.8s' },
  { src: '/slumart-ui/peeps/peep-9.svg', ml: '-16px', bob: 'sa-bob-a', size: 'h-[114px] sm:h-[170px] md:h-[188px]', phoneVariant: 2, shootLabel: '+$10', shootDelay: '2.3s' },
  { src: '/slumart-ui/peeps/peep-10.svg', ml: '-14px', bob: 'sa-bob-b', size: 'h-[116px] sm:h-[174px] md:h-[192px]', phoneVariant: 0, shootLabel: '+$2', shootDelay: '1.4s' },
];

/** Hand-drawn Open-Peeps-styled smartphone + fingers overlay so every character visibly holds a phone */
function PhoneInHandsSvg({ variant }: { variant: 0 | 1 | 2 }) {
  const tilt = variant === 0 ? '-rotate-6' : variant === 1 ? 'rotate-6' : 'rotate-0';
  return (
    <svg
      viewBox="0 0 80 72"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute bottom-0 left-1/2 z-20 h-[35%] w-[38%] -translate-x-1/2 ${tilt} drop-shadow-[0_2px_6px_rgba(250,204,21,0.45)]`}
    >
      {/* Left hand holding phone */}
      <path
        d="M14 48 C18 40 24 38 28 42 L28 58 L16 62 Z"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Smartphone body */}
      <rect
        x="24"
        y="12"
        width="32"
        height="50"
        rx="6"
        fill="#11131A"
        stroke="#FFFFFF"
        strokeWidth="2.6"
      />
      {/* Glowing amber donation screen */}
      <rect x="28" y="18" width="24" height="36" rx="2.5" fill="#FEF08A" />
      <rect x="30" y="21" width="20" height="30" rx="1.5" fill="#F59E0B" fillOpacity="0.35" />
      {/* Mini $2 coin inside phone screen */}
      <circle cx="40" cy="35" r="7" fill="#F59E0B" />
      <path d="M40 31V39M38 33.5C38 32.6 39 32 40 32C41.2 32 42 32.7 42 33.5C42 34.4 41 34.8 40 35C39 35.2 38 35.6 38 36.5C38 37.3 38.9 38 40 38C41.1 38 42 37.3 42 36.4" stroke="#11131A" strokeWidth="1.5" strokeLinecap="round" />
      {/* Right hand / thumb */}
      <path
        d="M66 48 C62 39 55 37 51 42 L52 57 L64 62 Z"
        fill="#FFFFFF"
        stroke="#000000"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Star + +$2 burst shooting straight out of a character's smartphone toward SLUM ART FOUNDATION */
function PhoneStarShooter({ label, delay }: { label: string; delay: string }) {
  return (
    <div
      style={{ '--delay': delay } as React.CSSProperties}
      className="sa-phone-shoot pointer-events-none absolute bottom-[48%] left-1/2 z-30 flex -translate-x-1/2 flex-col items-center"
    >
      {/* +$2 / +$10 glowing pill */}
      <span className="rounded-full border border-amber-300/90 bg-[#090B12]/95 px-2 py-0.5 text-[10px] font-black text-amber-300 shadow-[0_0_14px_rgba(250,204,21,0.8)] sm:px-2.5 sm:text-xs">
        {label}
      </span>
      {/* Sparkling golden 4-point star trail */}
      <div className="mt-1 flex items-center gap-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#FACC15" className="drop-shadow-[0_0_6px_rgba(250,204,21,0.9)]">
          <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
        </svg>
        <span className="h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#FEF08A]" />
        <svg width="10" height="10" viewBox="0 0 24 24" fill="#FEF08A">
          <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
        </svg>
      </div>
    </div>
  );
}

function CrowdStrip() {
  return (
    <div className="flex shrink-0 items-end px-4 sm:px-8">
      {CROWD_MEMBERS.map((person, idx) => (
        <div
          key={idx}
          style={{ marginLeft: person.ml }}
          className={`relative shrink-0 ${person.bob}`}
        >
          {person.shootLabel && (
            <PhoneStarShooter label={person.shootLabel} delay={person.shootDelay || '0s'} />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={person.src}
            alt=""
            aria-hidden="true"
            className={`${person.size} w-auto select-none object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]`}
          />
          <PhoneInHandsSvg variant={person.phoneVariant} />
        </div>
      ))}
    </div>
  );
}

export function CrowdFooter() {
  // Continuously fills the giant SLUM ART FOUNDATION text with yellow as +$2 / +$10 stars shoot from the phones.
  const [fillPercent, setFillPercent] = useState(26);

  useEffect(() => {
    const timer = setInterval(() => {
      setFillPercent((prev) => (prev >= 100 ? 14 : Math.min(100, prev + 8)));
    }, 1050);
    return () => clearInterval(timer);
  }, []);

  const clipTop = 160 - (fillPercent / 100) * 160;

  return (
    <footer className="relative overflow-x-clip bg-[#090B12] pt-12 text-white sm:pt-16">
      <style jsx global>{`
        @keyframes sa-crowd-walk {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes sa-bob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes sa-phone-launch {
          0% {
            transform: translate(-50%, 10px) scale(0.5);
            opacity: 0;
          }
          18% {
            opacity: 1;
            transform: translate(-50%, -24px) scale(0.95);
          }
          72% {
            opacity: 1;
            transform: translate(-50%, -175px) scale(1.1);
          }
          100% {
            transform: translate(-50%, -250px) scale(0.8);
            opacity: 0;
          }
        }
        .sa-crowd-track {
          display: flex;
          width: max-content;
          animation: sa-crowd-walk 28s linear infinite;
        }
        .sa-bob-a {
          animation: sa-bob 0.85s ease-in-out infinite;
        }
        .sa-bob-b {
          animation: sa-bob 0.95s ease-in-out infinite 0.35s;
        }
        .sa-phone-shoot {
          animation: sa-phone-launch 3.1s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          animation-delay: var(--delay, 0s);
        }
      `}</style>

      {/* Headline */}
      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center">
        <p className="text-sm font-medium text-white/85 sm:text-xl">
          Every donation helps us{' '}
          <span className="font-semibold text-[#F59E0B] drop-shadow-[0_0_16px_rgba(245,158,11,0.55)]">
            build a greater future together
          </span>
        </p>
      </div>

      {/* Interactive Shooting Stage: Giant SLUM ART FOUNDATION + Walking Smartphone Crowd */}
      <div className="relative mt-5 overflow-x-clip">
        {/* Full unclipped SLUM ART FOUNDATION SVG (never cuts off to SLUM ART FOUND on any viewport) */}
        <div className="relative z-10 select-none border-b border-amber-500/45 px-2 py-2 sm:px-4 sm:py-3">
          <svg
            viewBox="0 0 1400 160"
            className="mx-auto block h-auto w-full max-w-[1440px] overflow-visible"
            role="img"
            aria-label="SLUM ART FOUNDATION"
          >
            <defs>
              <linearGradient id="sa-gold-fill" x1="0" y1="160" x2="0" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="55%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#FEF08A" />
              </linearGradient>
              <clipPath id="sa-foundation-progress">
                <rect
                  x="0"
                  y={clipTop}
                  width="1400"
                  height={160 - clipTop}
                  style={{ transition: 'y 700ms ease-out, height 700ms ease-out' }}
                />
              </clipPath>
            </defs>

            {/* Outlined background text */}
            <text
              x="700"
              y="124"
              textAnchor="middle"
              textLength="1340"
              lengthAdjust="spacingAndGlyphs"
              fill="transparent"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="2"
              className="font-sans text-[104px] font-black uppercase tracking-tight"
            >
              SLUM ART FOUNDATION
            </text>

            {/* Golden rising fill layer fed by +$2 stars shooting out of phones */}
            <text
              x="700"
              y="124"
              textAnchor="middle"
              textLength="1340"
              lengthAdjust="spacingAndGlyphs"
              fill="url(#sa-gold-fill)"
              clipPath="url(#sa-foundation-progress)"
              className="font-sans text-[104px] font-black uppercase tracking-tight"
              style={{ filter: 'drop-shadow(0 0 22px rgba(245,158,11,0.55))' }}
            >
              SLUM ART FOUNDATION
            </text>
          </svg>
        </div>

        {/* Continuously moving human crowd holding phones + shooting +$2 stars into SLUM ART FOUNDATION */}
        <div
          className="relative z-20 w-full pt-12 sm:pt-20"
          role="img"
          aria-label="Animated supporters holding phones sending $2 stars to Slum Art Foundation"
        >
          <div className="sa-crowd-track">
            <CrowdStrip />
            <CrowdStrip />
          </div>
        </div>
      </div>

      {/* Bottom footer bar */}
      <div className="relative z-30 border-t border-white/10 bg-[#07090E]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:px-8 sm:py-5 sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start sm:gap-4">
            <SlumArtLogo dark size="sm" />
            <p className="text-xs text-white/55">© 2026 Slum Art Foundation • Lagos, Nigeria</p>
            <div className="flex items-center gap-2">
              {['in', 'ig', 'X'].map((label) => (
                <a
                  key={label}
                  href="#about"
                  aria-label={label}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-[11px] font-bold text-white/65 transition-colors hover:border-white/40 hover:text-white"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-white/70 sm:gap-5">
            <Link href="/" className="px-1 py-2 hover:text-white">Home</Link>
            <a href="#about" className="px-1 py-2 hover:text-white">About</a>
            <a href="#collage" className="px-1 py-2 hover:text-white">Collage</a>
            <Link href="/donate" className="px-1 py-2 hover:text-white">Donate</Link>
            <Link
              href="/donate"
              className="inline-flex min-h-[40px] items-center rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500 hover:text-[#090B12]"
            >
              Donate Paystack
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex min-h-[40px] items-center rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15"
            >
              Top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
