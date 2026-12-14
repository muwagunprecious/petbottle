import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-black/10 bg-ink text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="display text-4xl">THE BOTTLE<br /><span className="text-amber">&amp; THE BOOK</span></p>
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">One moving artwork. One comic book. Schools made possible by PET bottles collected across Nigeria.</p>
        </div>
        <div>
          <p className="eyebrow text-amber">Explore</p>
          <div className="mt-5 flex flex-col gap-3 text-sm"><Link href="/story">Our story</Link><Link href="/comic">The comic</Link><Link href="/mission">PET-bottle schools</Link><Link href="/impact">Verified impact</Link></div>
        </div>
        <div>
          <p className="eyebrow text-amber">Support</p>
          <div className="mt-5 flex flex-col gap-3 text-sm"><Link href="/subscribe">Subscribe</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/subscription-policy">Subscription policy</Link></div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5"><div className="container text-xs text-white/50">© {new Date().getFullYear()} Slum Art Foundation · Lagos, Nigeria</div></div>
    </footer>
  );
}
