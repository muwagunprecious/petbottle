'use client';

import Link from 'next/link';
import { SlumArtLogo } from './SlumArtLogo';

export function CrowdFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#090B12] pt-16 text-white">
      {/* Headline */}
      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center">
        <p className="text-base font-medium text-white/85 sm:text-xl">
          Every donation helps us{' '}
          <span className="font-semibold text-[#F59E0B] drop-shadow-[0_0_16px_rgba(245,158,11,0.55)]">
            build a greater future together
          </span>
        </p>
      </div>

      {/* Giant outlined SLUM ART FOUNDATION watermark + floating donation badges */}
      <div className="relative mt-6 select-none overflow-hidden border-b border-amber-500/35 py-2">
        <p
          aria-hidden="true"
          className="whitespace-nowrap text-center text-[11vw] font-black uppercase leading-none tracking-tight text-transparent"
          style={{ WebkitTextStroke: '1px rgba(255,255,255,0.16)' }}
        >
          SLUM ART FOUNDATION
        </p>
        {/* Subtle floating golden particles & donation bubbles */}
        <span className="pointer-events-none absolute left-[22%] top-[34%] h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_14px_#F59E0B]" />
        <span className="pointer-events-none absolute left-[40%] top-[24%] h-1.5 w-1.5 rounded-full bg-amber-300/80" />
        <span className="pointer-events-none absolute right-[17%] bottom-2 rounded-full border border-amber-400/50 bg-[#090B12]/90 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
          +$2
        </span>
        <span className="pointer-events-none absolute right-[4%] top-4 rounded-full border border-white/20 bg-[#090B12]/80 px-2.5 py-0.5 text-[10px] font-bold text-white/60">
          +$10
        </span>
      </div>

      {/* Monochrome comic-style illustrated crowd along the horizon */}
      <div className="mx-auto max-w-7xl px-4 pt-6">
        <svg viewBox="0 0 1200 220" className="h-auto w-full" role="img" aria-label="Illustrated community supporters">
          {/* Left group of supporters */}
          <g fill="#FFFFFF" stroke="#090B12" strokeWidth="4" strokeLinejoin="round">
            {/* Person 1 */}
            <path d="M55 220 L55 152 Q55 128 84 128 Q114 128 114 152 L114 220 Z" fill="#090B12" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="84" cy="96" r="24" />
            <path d="M62 86 Q84 60 108 86" fill="#090B12" />
            <circle cx="77" cy="95" r="2.2" fill="#090B12" />
            <circle cx="91" cy="95" r="2.2" fill="#090B12" />
            <path d="M79 107 Q84 112 90 107" fill="none" stroke="#090B12" strokeWidth="2.5" />

            {/* Person 2 (striped shirt + sunglasses) */}
            <path d="M112 220 L118 142 Q120 126 156 126 Q192 126 196 142 L202 220 Z" />
            <g stroke="#090B12" strokeWidth="3">
              <line x1="120" y1="146" x2="194" y2="146" />
              <line x1="118" y1="160" x2="196" y2="160" />
              <line x1="116" y1="174" x2="198" y2="174" />
              <line x1="115" y1="188" x2="199" y2="188" />
              <line x1="114" y1="202" x2="200" y2="202" />
            </g>
            <circle cx="156" cy="94" r="26" />
            <path d="M128 86 Q156 54 184 86" fill="#090B12" />
            <rect x="136" y="88" width="17" height="11" rx="3" fill="#090B12" />
            <rect x="158" y="88" width="17" height="11" rx="3" fill="#090B12" />
            <rect x="145" y="105" width="22" height="8" rx="3" fill="#FFFFFF" stroke="#090B12" strokeWidth="2.5" />

            {/* Person 3 (polka cardigan) */}
            <path d="M210 220 L218 144 Q224 128 262 128 Q300 128 306 144 L314 220 Z" />
            <path d="M244 130 L280 130 L284 220 L240 220 Z" fill="#090B12" />
            <circle cx="262" cy="96" r="26" />
            <path d="M228 96 Q230 56 264 56 Q298 56 296 98" fill="#090B12" />
            <circle cx="253" cy="94" r="5" fill="#FFFFFF" stroke="#090B12" strokeWidth="2.5" />
            <circle cx="271" cy="94" r="5" fill="#FFFFFF" stroke="#090B12" strokeWidth="2.5" />
            <circle cx="253" cy="94" r="1.8" fill="#090B12" />
            <circle cx="271" cy="94" r="1.8" fill="#090B12" />

            {/* Person 4 (tank top + shades) */}
            <path d="M322 220 L330 148 Q336 132 372 132 Q408 132 414 148 L422 220 Z" />
            <path d="M342 134 L402 134 L412 220 L332 220 Z" fill="#090B12" />
            <circle cx="372" cy="98" r="26" />
            <path d="M340 124 Q338 62 372 62 Q406 62 404 124" fill="#090B12" />
            <rect x="353" y="92" width="16" height="10" rx="4" fill="#090B12" />
            <rect x="374" y="92" width="16" height="10" rx="4" fill="#090B12" />

            {/* Center group */}
            {/* Person 5 (striped shirt) */}
            <path d="M510 220 L516 146 Q522 130 556 130 Q590 130 596 146 L602 220 Z" />
            <g stroke="#090B12" strokeWidth="3">
              <line x1="518" y1="150" x2="594" y2="150" />
              <line x1="516" y1="166" x2="596" y2="166" />
              <line x1="514" y1="182" x2="598" y2="182" />
              <line x1="512" y1="198" x2="600" y2="198" />
            </g>
            <circle cx="556" cy="94" r="26" />
            <circle cx="548" cy="92" r="2.2" fill="#090B12" />
            <circle cx="564" cy="92" r="2.2" fill="#090B12" />
            <path d="M546 105 Q556 100 566 105" fill="none" stroke="#090B12" strokeWidth="3" />

            {/* Person 6 (glasses + phone) */}
            <path d="M622 220 L628 144 Q634 128 672 128 Q710 128 716 144 L722 220 Z" />
            <circle cx="672" cy="94" r="25" />
            <path d="M648 84 Q672 58 696 84" fill="#090B12" />
            <circle cx="662" cy="94" r="6" fill="none" stroke="#090B12" strokeWidth="2.5" />
            <circle cx="680" cy="94" r="6" fill="none" stroke="#090B12" strokeWidth="2.5" />
            <rect x="630" y="146" width="20" height="32" rx="3" transform="rotate(-12 630 146)" />

            {/* Person 7 (beanie + hoodie) */}
            <path d="M744 220 L752 146 Q760 132 798 132 Q836 132 844 146 L852 220 Z" />
            <circle cx="798" cy="98" r="25" />
            <path d="M772 90 Q798 56 824 90 Z" fill="#FFFFFF" stroke="#090B12" strokeWidth="3.5" />
            <circle cx="790" cy="98" r="2.2" fill="#090B12" />
            <circle cx="806" cy="98" r="2.2" fill="#090B12" />

            {/* Right group */}
            {/* Person 8 (bearded + glasses) */}
            <path d="M960 220 L966 146 Q972 130 1010 130 Q1048 130 1054 146 L1060 220 Z" fill="#090B12" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="1010" cy="96" r="26" />
            <path d="M988 106 Q1010 128 1032 106" fill="#090B12" />
            <circle cx="1001" cy="94" r="6" fill="none" stroke="#090B12" strokeWidth="2.5" />
            <circle cx="1019" cy="94" r="6" fill="none" stroke="#090B12" strokeWidth="2.5" />

            {/* Person 9 */}
            <path d="M1066 220 L1072 148 Q1078 132 1114 132 Q1150 132 1156 148 L1162 220 Z" fill="#090B12" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="1114" cy="98" r="24" />
            <circle cx="1106" cy="96" r="5" fill="none" stroke="#090B12" strokeWidth="2.5" />
            <circle cx="1122" cy="96" r="5" fill="none" stroke="#090B12" strokeWidth="2.5" />
          </g>
        </svg>
      </div>

      {/* Bottom footer bar */}
      <div className="border-t border-white/10 bg-[#07090E]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-center gap-4">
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

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-white/70">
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
