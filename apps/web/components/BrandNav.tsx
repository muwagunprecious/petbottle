'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface BrandNavProps {
  loggedInEmail?: string | null;
  role?: string | null;
  primaryHref?: string;
  primaryLabel?: string;
}

export function BrandNav({
  loggedInEmail,
  role,
  primaryHref = '/register',
  primaryLabel = 'Join the Movement',
}: BrandNavProps) {
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/#story', label: 'The Story' },
    { href: '/#mission', label: 'The Mission' },
    { href: '/#content', label: 'The Content' },
    { href: '/#how-it-works', label: 'How It Works' },
  ];

  const accountHref = role === 'admin' ? '/admin' : loggedInEmail ? '/dashboard' : '/login';
  const accountLabel = role === 'admin' ? 'Admin' : loggedInEmail ? 'My Account' : 'Login';

  return (
    <header
      className={`sticky top-0 z-50 border-b border-white/10 bg-[#103F42]/95 text-white backdrop-blur-md transition-all duration-200 ${
        compact ? 'py-2.5 shadow-lg shadow-[#092C2F]/30' : 'py-4'
      }`}
    >
      <div className="container flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#09C9AC] text-[#092C2F] font-display font-bold text-lg tracking-tight">
            SA
          </div>
          <div className="leading-tight">
            <span className="block font-display text-sm sm:text-base font-bold tracking-tight text-white">
              Slum Art Foundation
            </span>
            <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#39E3C5]">
              The Bottle &amp; The Book
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-white/85">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[#39E3C5]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href={accountHref}
            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-[#39E3C5] hover:text-[#39E3C5]"
          >
            {accountLabel}
          </Link>
          <Link
            href={primaryHref}
            className="rounded-lg bg-[#09C9AC] px-4 py-2 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5]"
          >
            {primaryLabel}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white"
        >
          <span className="sr-only">Menu</span>
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#092C2F] px-5 py-4">
          <div className="flex flex-col gap-3 text-sm font-medium text-white/90">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 hover:text-[#39E3C5]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 pt-3 border-t border-white/10">
              <Link
                href={accountHref}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-white/20 px-4 py-2.5 text-center font-semibold text-white"
              >
                {accountLabel}
              </Link>
              <Link
                href={primaryHref}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#09C9AC] px-4 py-2.5 text-center font-bold text-[#092C2F]"
              >
                {primaryLabel}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
