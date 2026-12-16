'use client';

import Image from 'next/image';
import { useState } from 'react';

const CAMPAIGN_PHOTOS = [
  {
    src: '/campaign/WhatsApp Image 2026-12-13 at 8.53.39 PM.jpeg',
    caption: 'Adetunwase Adenle — Build With Me · 36 PET-Bottle Schools Across Nigeria',
    span: 'md:col-span-6 md:row-span-2',
  },
  {
    src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.58 PM.jpeg',
    caption: 'The Moving PET-Bottle House Vehicle on Lagos streets',
    span: 'md:col-span-6',
  },
  {
    src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM (2).jpeg',
    caption: 'Front golden PET-bottle facade crafted by hand',
    span: 'md:col-span-3',
  },
  {
    src: '/campaign/WhatsApp Image 2026-12-13 at 8.53.39 PM (1).jpeg',
    caption: 'Slum Art Mentorship & Support — on the moving bottle vehicle',
    span: 'md:col-span-3',
  },
  {
    src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM.jpeg',
    caption: 'Side profile of the Sustainable Creative Education mobile classroom',
    span: 'md:col-span-4',
  },
  {
    src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM (1).jpeg',
    caption: 'Rear structural PET-bottle wall on the road',
    span: 'md:col-span-4',
  },
  {
    src: '/campaign/WhatsApp Image 2026-12-13 at 8.53.38 PM.jpeg',
    caption: 'Build With Me — 36 PET-Bottle Schools campaign portrait',
    span: 'md:col-span-4',
  },
] as const;

export function VehicleGallerySection() {
  const [lightbox, setLightbox] = useState<(typeof CAMPAIGN_PHOTOS)[number] | null>(null);

  return (
    <section className="border-t border-white/10 bg-[#090B12] py-14 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
              THE MOVING PET-BOTTLE VEHICLE · LAGOS TO 36 STATES
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Build With Me — On The Road
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-white/60">
            Real documentary photographs of the hand-built PET-bottle campaign vehicle touring Nigeria to fund 36 sustainable schools.
          </p>
        </div>

        <div className="grid auto-rows-[220px] grid-cols-1 gap-4 sm:auto-rows-[240px] sm:grid-cols-2 md:grid-cols-12">
          {CAMPAIGN_PHOTOS.map((photo) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setLightbox(photo)}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#121520] text-left ${photo.span}`}
            >
              <Image
                src={photo.src}
                alt={photo.caption}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B12]/85 via-transparent to-transparent opacity-90" />
              <p className="absolute bottom-3.5 left-4 right-4 text-xs font-semibold text-white/90">
                {photo.caption}
              </p>
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setLightbox(null); }}
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#121520] p-4">
            <button
              type="button"
              aria-label="Close photo"
              onClick={() => setLightbox(null)}
              className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-xl text-white hover:bg-amber-500 hover:text-black"
            >
              ×
            </button>
            <div className="relative h-[54vh] w-full sm:h-[70vh]">
              <Image src={lightbox.src} alt={lightbox.caption} fill className="object-contain" />
            </div>
            <p className="mt-3 text-center text-sm font-medium text-white/80">{lightbox.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
}
