'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SlumArtLogo } from './SlumArtLogo';

interface BrandNavProps {
  loggedInEmail?: string | null;
  role?: string | null;
  primaryHref?: string;
  primaryLabel?: string;
}

export function BrandNav({
  loggedInEmail,
  role,
  primaryHref = '/donate',
  primaryLabel = 'Donate',
}: BrandNavProps) {
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/about', label: 'About' },
    { href: '/#story', label: 'Our Impact' },
    { href: '/#content', label: 'Our Projects' },
    { href: '/join-movement', label: 'Get Involved' },
    { href: '/#collages', label: 'Collages' },
    { href: '/contact', label: 'Contact' },
  ];

  const accountHref = role === 'admin' ? '/admin' : loggedInEmail ? '/dashboard' : '/login';
  const accountLabel = role === 'admin' ? 'Admin' : loggedInEmail ? 'My Account' : 'Login';
  const resolvedPrimaryHref = primaryHref === '/register' ? '/join-movement' : primaryHref;
  const resolvedPrimaryLabel = primaryLabel === 'Join movement' ? 'Donate to Join' : primaryLabel;

  return (
    <header
      className={`sticky top-0 z-50 border-b border-white/10 bg-[#111111] text-white transition-all duration-150 ${
        compact ? 'py-2.5' : 'py-3.5'
      }`}
    >
      <div className="container flex items-center justify-between gap-6">
        <Link href="/" className="shrink-0" aria-label="Slum Art Foundation Home">
          <SlumArtLogo tone="light" compact={compact} />
        </Link>

        <div className="hidden lg:flex items-center gap-7 text-sm font-normal text-white/85">
          <nav className="flex items-center gap-7">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[#F5A000]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 pl-2">
            <Link
              href={accountHref}
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold tracking-[0.01em] text-white transition hover:border-[#F5A000] hover:text-[#F5A000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A000]"
            >
              {accountLabel}
            </Link>
            <Link
              href={resolvedPrimaryHref}
              className="inline-flex min-w-[132px] min-h-[42px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {resolvedPrimaryLabel}
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white"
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
        <div className="lg:hidden border-t border-white/10 bg-[#111111] px-5 py-4">
          <div className="flex flex-col gap-3 text-sm text-white/90">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 hover:text-[#F5A000]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2.5 pt-3 border-t border-white/10">
              <Link
                href={accountHref}
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white"
              >
                {accountLabel}
              </Link>
              <Link
                href={resolvedPrimaryHref}
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-sm font-semibold text-[#111111]"
              >
                {resolvedPrimaryLabel}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
