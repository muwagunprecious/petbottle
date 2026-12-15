'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

interface Artwork {
  id: string;
  title: string;
  price: number;
  image: string;
  frame: 'wood' | 'black' | 'silver';
}

const INITIAL_ARTWORKS: Artwork[] = [
  { id: 'art-1', title: 'Lagos Crown I', price: 25000, image: '/slumart-ui/gallery/art-1.jpg', frame: 'wood' },
  { id: 'art-2', title: 'Azure Majesty', price: 30000, image: '/slumart-ui/gallery/art-2.jpg', frame: 'black' },
  { id: 'art-3', title: 'Emerald Gaze', price: 35000, image: '/slumart-ui/gallery/art-3.jpg', frame: 'silver' },
  { id: 'art-4', title: 'Ijora Muse', price: 40000, image: '/slumart-ui/gallery/art-4.jpg', frame: 'wood' },
  { id: 'art-5', title: 'Golden Horizon', price: 50000, image: '/slumart-ui/gallery/art-5.jpg', frame: 'black' },
  { id: 'art-6', title: 'Botanical Spirit', price: 65000, image: '/slumart-ui/gallery/art-6.jpg', frame: 'silver' },
  { id: 'art-7', title: 'Amber Silhouette', price: 75000, image: '/slumart-ui/gallery/art-7.jpg', frame: 'black' },
  { id: 'art-8', title: 'Lagoon Dreamer', price: 45000, image: '/slumart-ui/gallery/art-8.jpg', frame: 'wood' },
  { id: 'art-9', title: 'Resilience Study', price: 55000, image: '/slumart-ui/gallery/art-9.jpg', frame: 'black' },
  { id: 'art-10', title: 'Sunlit Paper', price: 60000, image: '/slumart-ui/gallery/art-10.jpg', frame: 'silver' },
  { id: 'art-11', title: 'Youth Portrait', price: 40000, image: '/slumart-ui/gallery/art-11.jpg', frame: 'wood' },
  { id: 'art-12', title: 'Onigbongbo Light', price: 70000, image: '/slumart-ui/gallery/art-12.jpg', frame: 'black' },
];

export function GalleryWallSection() {
  const [items, setItems] = useState<Artwork[]>(INITIAL_ARTWORKS);
  const [activeIndex, setActiveIndex] = useState(3);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const prev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIndex((i) => (i + 1) % items.length);

  function handleDrop(targetIdx: number) {
    if (dragIdx === null || dragIdx === targetIdx) return;
    setItems((current) => {
      const copy = [...current];
      const moved = copy[dragIdx];
      const target = copy[targetIdx];
      if (!moved || !target) return current;
      copy[dragIdx] = target;
      copy[targetIdx] = moved;
      return copy;
    });
    setActiveIndex(targetIdx);
    setDragIdx(null);
  }

  // Show a 7-frame window centered around activeIndex so the spotlighted work is always center stage.
  const windowOffsets = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <section id="collage" className="relative overflow-hidden bg-[#FAF9F6] py-16 text-[#18181B] sm:py-20">
      <div className="mx-auto max-w-7xl px-5 text-center sm:px-8">
        <p className="text-base font-medium text-[#27272A] sm:text-lg">
          A gallery wall you can rearrange, right on the page.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Drag any framed collage onto another to swap positions, or click a frame to spotlight and support.
        </p>
      </div>

      {/* Museum gallery rail */}
      <div className="relative mt-10">
        <div className="h-[3px] w-full bg-gradient-to-b from-zinc-300 to-zinc-100 shadow-sm" />

        {/* Left / Right arrows */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous artwork"
          className="absolute left-3 top-1/2 z-30 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-lg font-bold text-zinc-700 shadow-md transition-transform hover:scale-105 sm:left-6"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next artwork"
          className="absolute right-3 top-1/2 z-30 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-lg font-bold text-zinc-700 shadow-md transition-transform hover:scale-105 sm:right-6"
        >
          ›
        </button>

        <div className="mx-auto flex max-w-[1440px] items-start justify-center gap-5 overflow-hidden px-6 pb-8 pt-0 sm:gap-7">
          {windowOffsets.map((offset) => {
            const idx = (activeIndex + offset + items.length) % items.length;
            const art = items[idx]!;
            const isCenter = offset === 0;
            const frameBorder =
              art.frame === 'wood'
                ? 'border-[10px] border-[#C69C6D] ring-1 ring-[#9C754B]'
                : art.frame === 'black'
                  ? 'border-[10px] border-[#1F2128] ring-1 ring-black/40'
                  : 'border-[9px] border-[#D4D4D8] ring-1 ring-zinc-400';

            return (
              <div
                key={`${art.id}-${offset}`}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                onClick={() => setActiveIndex(idx)}
                className={`relative flex shrink-0 cursor-grab flex-col items-center transition-all duration-300 active:cursor-grabbing ${
                  Math.abs(offset) === 3 ? 'hidden xl:flex opacity-75' : Math.abs(offset) === 2 ? 'hidden md:flex opacity-90' : 'flex'
                } ${isCenter ? 'z-20 scale-105' : 'z-10 scale-95 hover:scale-100'}`}
              >
                {/* Warm spotlight behind the center frame */}
                {isCenter && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-10 top-6 -z-10 h-80 rounded-full bg-amber-300/35 blur-3xl"
                  />
                )}

                {/* Brass hook + wire + picture lamp */}
                <div className="flex flex-col items-center">
                  <div className="h-5 w-1.5 rounded-b bg-gradient-to-b from-[#B48A3E] to-[#D6AE5A]" />
                  <svg width="84" height="28" viewBox="0 0 84 28" className="-mt-1" aria-hidden="true">
                    <line x1="42" y1="0" x2="14" y2="26" stroke="#71717A" strokeWidth="1" />
                    <line x1="42" y1="0" x2="70" y2="26" stroke="#71717A" strokeWidth="1" />
                  </svg>
                  <div
                    className={`-mt-2 mb-1.5 h-2 w-20 rounded-full ${
                      isCenter
                        ? 'bg-gradient-to-r from-[#D4A441] via-[#FDE68A] to-[#D4A441] shadow-[0_6px_20px_rgba(245,158,11,0.75)]'
                        : 'bg-gradient-to-r from-[#9A7B38] via-[#C9A85B] to-[#9A7B38]'
                    }`}
                  />
                </div>

                {/* Museum frame + matte border + artwork */}
                <div
                  className={`relative bg-[#F5F3EE] p-3 shadow-[0_18px_36px_rgba(0,0,0,0.16)] ${frameBorder} ${
                    isCenter ? 'w-[205px] sm:w-[235px]' : 'w-[170px] sm:w-[190px]'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-200">
                    <Image
                      src={art.image}
                      alt={art.title}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* Price pill */}
                <Link
                  href="/donate"
                  onClick={(e) => e.stopPropagation()}
                  className={`mt-4 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold shadow-sm transition-colors ${
                    isCenter
                      ? 'border-zinc-200 bg-white text-zinc-900 hover:border-amber-500'
                      : 'border-zinc-200/80 bg-white/90 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {isCenter && <span className="h-2 w-2 rounded-full bg-teal-500" />}
                  <span>₦{art.price.toLocaleString('en-NG')}</span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Dot pagination bar */}
        <div className="mt-4 flex justify-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-zinc-200/75 px-4 py-2">
            {items.map((art, idx) => (
              <button
                key={art.id}
                type="button"
                aria-label={`View ${art.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeIndex ? 'w-5 bg-zinc-900' : 'w-1.5 bg-zinc-400 hover:bg-zinc-600'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
