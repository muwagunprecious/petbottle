'use client';

import Link from 'next/link';
import { useState } from 'react';
import { JoinMovementModal } from './JoinMovementModal';

const links: [string, string][] = [
  ['Story', '/story'], ['The Comic', '/comic'], ['Mission', '/mission'],
  ['Movement', '/movement'], ['Impact', '/impact'], ['Donate', '/donate'],
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b border-black/10 bg-canvas/95 sticky top-0 z-50 backdrop-blur-md">
      <div className="container flex h-[76px] items-center justify-between">
        <Link href="/" className="display text-[21px] leading-none" aria-label="The Bottle and the Book home">
          THE BOTTLE<br /><span className="text-amber">&amp; THE BOOK</span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {links.map(([label, href]) => <Link key={href} href={href} className="text-sm font-bold hover:text-amber">{label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <Link href="/login" className="text-sm font-bold">Sign in</Link>
          <JoinMovementModal label="Join the Guinness World Record" className="btn btn-primary !min-h-[44px] text-sm" />
        </div>
        <button className="sm:hidden border border-ink h-11 w-11 font-bold" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">{open ? '×' : '≡'}</button>
      </div>
      {open && <nav className="sm:hidden border-t border-black/10 bg-canvas px-5 py-5" aria-label="Mobile navigation">
        <div className="flex flex-col gap-4 font-bold">
          {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          <JoinMovementModal label="Join the Guinness World Record" className="btn btn-primary w-full !min-h-[44px] text-sm" />
        </div>
      </nav>}
    </header>
  );
}
