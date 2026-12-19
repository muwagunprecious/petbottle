'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { SlumArtLogo } from './SlumArtLogo';

function CrowdStrip() {
  const documentaryPhotos = [
    {
      src: '/campaign/WhatsApp Image 2026-12-13 at 8.53.39 PM.jpeg',
      alt: 'Adetunwase Adenle and the PET-bottle school campaign team',
      position: 'object-[50%_35%]',
    },
    {
      src: '/slumart-ui/pet-school-unveiling.jpg',
      alt: 'Community members at the Slum Art Bottle School unveiling',
      position: 'object-[50%_45%]',
    },
    {
      src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.58 PM.jpeg',
      alt: 'The moving PET-bottle house vehicle',
      position: 'object-[50%_50%]',
    },
  ];

  return (
    <div className="grid w-[min(1000px,95vw)] shrink-0 grid-cols-3 gap-2 px-4 sm:gap-3 sm:px-8">
      {documentaryPhotos.map((photo) => (
        <div key={photo.src} className="relative h-32 overflow-hidden rounded-t-xl border border-white/10 bg-[#121520] sm:h-44 md:h-52">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 640px) 33vw, 300px"
            className={`object-cover ${photo.position}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B12]/55 via-transparent to-transparent" />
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
