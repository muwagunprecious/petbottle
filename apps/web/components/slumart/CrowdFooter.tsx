'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SlumArtLogo } from './SlumArtLogo';

const RISING_BUBBLES = [
  { label: '+$2', left: '14%', delay: '0s', duration: '3.6s' },
  { label: '+$5', left: '28%', delay: '0.9s', duration: '4.1s' },
  { label: '+$2', left: '43%', delay: '1.7s', duration: '3.4s' },
  { label: '+$10', left: '58%', delay: '0.4s', duration: '3.9s' },
  { label: '+$2', left: '72%', delay: '2.1s', duration: '3.5s' },
  { label: '+$10', left: '86%', delay: '1.2s', duration: '4.0s' },
];

const CROWD_MEMBERS = [
  { src: '/slumart-ui/peeps/peep-1.svg', ml: '0px', bob: 'sa-bob-a', size: 'h-[115px] sm:h-[185px]' },
  { src: '/slumart-ui/peeps/peep-2.svg', ml: '-28px', bob: 'sa-bob-b', size: 'h-[122px] sm:h-[195px]' },
  { src: '/slumart-ui/peeps/peep-3.svg', ml: '-26px', bob: 'sa-bob-a', size: 'h-[118px] sm:h-[188px]' },
  { src: '/slumart-ui/peeps/peep-4.svg', ml: '-24px', bob: 'sa-bob-b', size: 'h-[120px] sm:h-[192px]' },
  { src: '/slumart-ui/peeps/peep-5.svg', ml: '24px', bob: 'sa-bob-a', size: 'h-[118px] sm:h-[190px]' },
  { src: '/slumart-ui/peeps/peep-6.svg', ml: '-14px', bob: 'sa-bob-b', size: 'h-[122px] sm:h-[194px]' },
  { src: '/slumart-ui/peeps/peep-7.svg', ml: '-10px', bob: 'sa-bob-a', size: 'h-[116px] sm:h-[186px]' },
  { src: '/slumart-ui/peeps/peep-8.svg', ml: '28px', bob: 'sa-bob-b', size: 'h-[122px] sm:h-[194px]' },
  { src: '/slumart-ui/peeps/peep-9.svg', ml: '-26px', bob: 'sa-bob-a', size: 'h-[118px] sm:h-[188px]' },
  { src: '/slumart-ui/peeps/peep-10.svg', ml: '-24px', bob: 'sa-bob-b', size: 'h-[120px] sm:h-[192px]' },
] as const;

function CrowdStrip() {
  return (
    <div className="flex shrink-0 items-end px-8">
      {CROWD_MEMBERS.map((person, idx) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={idx}
          src={person.src}
          alt=""
          aria-hidden="true"
          style={{ marginLeft: person.ml }}
          className={`${person.size} ${person.bob} w-auto shrink-0 select-none object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]`}
        />
      ))}
    </div>
  );
}

export function CrowdFooter() {
  // Continuously fills the giant SLUM ART FOUNDATION text with yellow as +$2 / +$10 bubbles rise into it.
  const [fillPercent, setFillPercent] = useState(24);

  useEffect(() => {
    const timer = setInterval(() => {
      setFillPercent((prev) => (prev >= 100 ? 12 : Math.min(100, prev + 8)));
    }, 1100);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="relative overflow-hidden bg-[#090B12] pt-16 text-white">
      <style jsx global>{`
        @keyframes sa-crowd-walk {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes sa-bob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes sa-bubble-rise {
          0% { transform: translateY(72px) scale(0.8); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(-48px) scale(1.08); opacity: 0; }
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
        .sa-bubble {
          animation: sa-bubble-rise var(--dur, 3.6s) ease-in-out infinite;
          animation-delay: var(--delay, 0s);
        }
      `}</style>

      {/* Headline */}
      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center">
        <p className="text-base font-medium text-white/85 sm:text-xl">
          Every donation helps us{' '}
          <span className="font-semibold text-[#F59E0B] drop-shadow-[0_0_16px_rgba(245,158,11,0.55)]">
            build a greater future together
          </span>
        </p>
      </div>

      {/* Giant SLUM ART FOUNDATION text that fills up with glowing yellow as +$2 bubbles rise into it */}
      <div className="relative mt-6 select-none overflow-hidden border-b border-amber-500/40 py-3">
        <div className="relative mx-auto w-full overflow-hidden">
          <p
            aria-hidden="true"
            className="whitespace-nowrap text-center text-[10.8vw] font-black uppercase leading-none tracking-tight text-transparent"
            style={{ WebkitTextStroke: '1.2px rgba(255,255,255,0.22)' }}
          >
            SLUM ART FOUNDATION
          </p>

          <p
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 whitespace-nowrap bg-gradient-to-t from-[#F59E0B] via-[#FACC15] to-[#FEF08A] bg-clip-text text-center text-[10.8vw] font-black uppercase leading-none tracking-tight text-transparent drop-shadow-[0_0_24px_rgba(245,158,11,0.45)] transition-[clip-path] duration-700 ease-out"
            style={{ clipPath: `inset(${100 - fillPercent}% 0 0 0)` }}
          >
            SLUM ART FOUNDATION
          </p>
        </div>

        {/* Rising +$2 / +$10 donation bubbles feeding the yellow fill */}
        {RISING_BUBBLES.map((b, i) => (
          <span
            key={i}
            style={
              {
                left: b.left,
                '--delay': b.delay,
                '--dur': b.duration,
              } as React.CSSProperties
            }
            className="sa-bubble pointer-events-none absolute bottom-2 z-20 rounded-full border border-amber-400/75 bg-[#090B12]/90 px-3 py-1 text-xs font-extrabold text-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.5)]"
          >
            {b.label}
          </span>
        ))}
      </div>

      {/* Continuously moving Open Peeps human crowd along the bottom horizon */}
      <div className="relative w-full overflow-hidden pt-5" role="img" aria-label="Animated community supporters walking together">
        <div className="sa-crowd-track">
          <CrowdStrip />
          <CrowdStrip />
        </div>
      </div>

      {/* Bottom footer bar */}
      <div className="border-t border-white/10 bg-[#07090E]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-6 text-center sm:flex-row sm:px-8 sm:py-5 sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-start">
            <SlumArtLogo dark size="sm" />
            <p className="text-xs text-white/55">© 2026 Slum Art Foundation • Lagos, Nigeria</p>
            <div className="flex items-center gap-2">
              {['in', 'ig', 'X'].map((label) => (
                <a
                  key={label}
                  href="#about"
                  aria-label={label}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-[11px] font-bold text-white/65 transition-colors hover:border-white/40 hover:text-white"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-white/70 sm:gap-5">
            <Link href="/" className="hover:text-white">Home</Link>
            <a href="#about" className="hover:text-white">About</a>
            <a href="#collage" className="hover:text-white">Collage</a>
            <Link href="/donate" className="hover:text-white">Donate</Link>
            <Link
              href="/donate"
              className="rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500 hover:text-[#090B12]"
            >
              Donate Paystack
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15"
            >
              Top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
