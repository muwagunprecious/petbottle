'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { JoinNoticeModal } from './JoinNoticeModal';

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
  primaryLabel = 'Join movement',
}: BrandNavProps) {
  const [compact, setCompact] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/#story', label: 'The Story' },
    { href: '/#content', label: 'The Content' },
    { href: '/#collages', label: 'Collages' },
    { href: '/#how-it-works', label: 'How It Works' },
    { href: '/donate', label: 'Donate' },
  ];

  const accountHref = role === 'admin' ? '/admin' : loggedInEmail ? '/dashboard' : '/login';
  const accountLabel = role === 'admin' ? 'Admin' : loggedInEmail ? 'My Account' : 'Login';
  const opensRegisterModal = primaryHref === '/register';

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b border-white/10 bg-[#111111] text-white transition-all duration-150 ${
          compact ? 'py-2.5' : 'py-3.5'
        }`}
      >
        <div className="container flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#F5A000] text-[#111111] font-bold text-base">
              SA
            </div>
            <div className="leading-tight">
              <span className="block text-sm sm:text-base font-bold text-white">
                Slum Art Foundation
              </span>
              <span className="block text-[11px] font-normal text-white/65">
                The Bottle &amp; The Book
              </span>
            </div>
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
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-white/25 px-4 text-sm font-normal text-white transition hover:border-[#F5A000] hover:text-[#F5A000]"
              >
                {accountLabel}
              </Link>
              {opensRegisterModal ? (
                <button
                  type="button"
                  onClick={() => setShowNotice(true)}
                  className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
                >
                  {primaryLabel}
                </button>
              ) : (
                <Link
                  href={primaryHref}
                  className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
                >
                  {primaryLabel}
                </Link>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/20 text-white"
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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-white/25 px-4 text-sm text-white"
                >
                  {accountLabel}
                </Link>
                {opensRegisterModal ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setShowNotice(true);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-4 text-sm font-medium text-[#111111]"
                  >
                    {primaryLabel}
                  </button>
                ) : (
                  <Link
                    href={primaryHref}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-4 text-sm font-medium text-[#111111]"
                  >
                    {primaryLabel}
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <JoinNoticeModal
        open={showNotice}
        onClose={() => setShowNotice(false)}
        targetHref="/register?confirmed=1"
      />
    </>
  );
}
