'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SlumArtLogo } from './SlumArtLogo';

export function SlumArtNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0C12]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-8">
        <Link href="/" aria-label="Slum Art Foundation home" className="hover:opacity-90">
          <SlumArtLogo dark size="sm" />
        </Link>

        <nav className="hidden items-center gap-9 text-sm font-medium text-white/80 md:flex" aria-label="Main navigation">
          <a href="#about" className="transition-colors hover:text-white">About</a>
          <a href="#collage" className="transition-colors hover:text-white">Collage</a>
          <a href="#cnn-portraits" className="transition-colors hover:text-white">CNN Portraits</a>
          <Link href="/donate" className="transition-colors hover:text-white">Donate</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="#collage"
            aria-label="Artwork gallery"
            className="hidden h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-white/35 hover:text-white sm:grid"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </a>
          <Link
            href="/donate"
            className="rounded-full bg-gradient-to-r from-[#F2741F] to-[#EA580C] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_24px_rgba(242,116,31,0.45)] transition-transform hover:scale-[1.02] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Donate Now
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-lg text-white md:hidden"
          >
            {menuOpen ? '×' : '≡'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-white/10 bg-[#0A0C12] px-5 py-4 md:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-3 text-sm font-medium text-white/85">
            <a href="#about" onClick={() => setMenuOpen(false)} className="py-1.5 hover:text-amber-400">About</a>
            <a href="#guinness-record" onClick={() => setMenuOpen(false)} className="py-1.5 hover:text-amber-400">Guinness World Record</a>
            <a href="#collage" onClick={() => setMenuOpen(false)} className="py-1.5 hover:text-amber-400">Portrait Gallery</a>
            <a href="#cnn-portraits" onClick={() => setMenuOpen(false)} className="py-1.5 hover:text-amber-400">CNN 147 Portraits</a>
            <Link href="/donate" onClick={() => setMenuOpen(false)} className="py-1.5 text-amber-400 font-bold">Donate &amp; QR Code</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
