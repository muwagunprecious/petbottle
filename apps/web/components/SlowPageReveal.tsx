'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const REVEAL_DELAY_MS = 60_000;
const FADE_OUT_MS = 500;

export function SlowPageReveal() {
  const pathname = usePathname();
  const [fadingPath, setFadingPath] = useState<string | null>(null);
  const [revealedPath, setRevealedPath] = useState<string | null>(null);

  const isRevealed = revealedPath === pathname;
  const isFading = fadingPath === pathname;
  const isDarkRoute = pathname?.startsWith('/slumfilms') ?? false;
  const bar = isDarkRoute ? 'skeleton-shimmer-dark' : 'skeleton-shimmer';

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
      aria-busy="true"
      aria-label="Loading page"
      className={`fixed inset-0 z-[99999] overflow-hidden transition-opacity duration-500 ease-out ${
        isDarkRoute ? 'bg-[#0b0d13]' : 'bg-white'
      } ${isFading ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      {/* Skeleton Header */}
      <div
        className={`h-16 w-full border-b ${
          isDarkRoute ? 'border-white/10 bg-[#0f121a]' : 'border-[#E5E7EB] bg-[#F8FAFC]'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <div className={`${bar} h-7 w-32 rounded-md`} />
          <div className="hidden md:flex items-center gap-6">
            <div className={`${bar} h-4 w-16 rounded-full`} />
            <div className={`${bar} h-4 w-20 rounded-full`} />
            <div className={`${bar} h-4 w-16 rounded-full`} />
            <div className={`${bar} h-4 w-16 rounded-full`} />
          </div>
          <div className={`${bar} h-9 w-24 rounded-full`} />
        </div>
      </div>

      {/* Skeleton Hero */}
      <div className="mx-auto max-w-[1280px] px-5 pt-8 sm:px-8 sm:pt-10 space-y-10">
        <div
          className={`relative h-[300px] sm:h-[400px] w-full overflow-hidden rounded-2xl p-6 sm:p-12 flex flex-col justify-end ${
            isDarkRoute ? 'bg-[#121620]' : 'bg-[#F8FAFC] border border-[#E5E7EB]'
          }`}
        >
          <div className="max-w-xl space-y-4">
            <div className={`${bar} h-5 w-28 rounded-full`} />
            <div className={`${bar} h-9 sm:h-12 w-full rounded-lg`} />
            <div className={`${bar} h-9 sm:h-12 w-3/4 rounded-lg`} />
            <div className={`${bar} h-4 w-5/6 rounded-full`} />
            <div className="flex gap-3 pt-2">
              <div className={`${bar} h-11 w-36 rounded-full`} />
              <div className={`${bar} h-11 w-32 rounded-full`} />
            </div>
          </div>
        </div>

        {/* Skeleton Section Heading + Grid */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className={`${bar} h-7 w-56 rounded-lg`} />
            <div className={`${bar} h-4 w-24 rounded-full`} />
          </div>

          <div
            className={`grid gap-5 ${
              isDarkRoute ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {Array.from({ length: isDarkRoute ? 6 : 3 }).map((_, idx) => (
              <div
                key={idx}
                className={`overflow-hidden rounded-2xl border ${
                  isDarkRoute ? 'border-white/10 bg-[#121620]' : 'border-[#E5E7EB] bg-white'
                }`}
              >
                <div className={`${bar} ${isDarkRoute ? 'aspect-[2/3]' : 'aspect-[16/10]'} w-full`} />
                {!isDarkRoute && (
                  <div className="space-y-3 p-5">
                    <div className={`${bar} h-4 w-24 rounded-full`} />
                    <div className={`${bar} h-6 w-4/5 rounded-md`} />
                    <div className={`${bar} h-4 w-full rounded-full`} />
                    <div className={`${bar} h-4 w-2/3 rounded-full`} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
