'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const REVEAL_DELAY_MS = 60_000;
const FADE_OUT_MS = 700;

export function SlowPageReveal() {
  const pathname = usePathname();
  const [fadingPath, setFadingPath] = useState<string | null>(null);
  const [revealedPath, setRevealedPath] = useState<string | null>(null);

  const isRevealed = revealedPath === pathname;
  const isFading = fadingPath === pathname;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const revealTimer = setTimeout(() => {
      setFadingPath(pathname);
      document.body.style.overflow = prevOverflow;
      hideTimer = setTimeout(() => {
        setRevealedPath(pathname);
      }, FADE_OUT_MS);
    }, REVEAL_DELAY_MS);

    return () => {
      clearTimeout(revealTimer);
      if (hideTimer) clearTimeout(hideTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [pathname]);

  if (isRevealed) return null;

  return (
    <div
      aria-hidden="true"
      className={`color-veil-surface fixed inset-0 z-[99999] transition-opacity duration-700 ease-out ${
        isFading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    />
  );
}
