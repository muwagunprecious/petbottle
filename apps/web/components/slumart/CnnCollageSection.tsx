'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { cnnReporters, type CnnReporter } from './cnnReporters';

export function CnnCollageSection() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReporter, setSelectedReporter] = useState<CnnReporter | null>(null);
  const [showAll, setShowAll] = useState(false);

  const filtered = cnnReporters.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.role.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const visible = searchTerm || showAll ? filtered : filtered.slice(0, 8);

  return (
    <section id="cnn-portraits" className="w-full border-t border-zinc-200 bg-white py-14 text-[#211812] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-12 sm:gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#211812]/60 sm:mb-3">
              MY FREEDOM DAY 2026
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#211812] sm:text-4xl">
              &ldquo;Thank You, CNN&rdquo; — 147 Portrait Collages
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#211812]/80 sm:text-base sm:leading-7">
              Collages created by children and volunteer artists at Slum Art using recycled materials,
              honoring CNN journalists in appreciation of their fight against modern-day slavery.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search CNN reporter..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-base text-[#211812] placeholder-zinc-400 outline-none focus:border-[#E86E4C] sm:text-sm"
            />
          </div>
        </div>

        {/* Master 147 Portrait Collage Card */}
        <div className="mb-14 grid grid-cols-1 items-center gap-8 rounded-2xl border border-zinc-200 bg-[#FFF9F7] p-6 sm:p-8 md:grid-cols-12">
          <div className="relative h-64 w-full overflow-hidden rounded-xl border border-zinc-200 bg-white sm:h-72 md:col-span-5">
            <Image
              src="/slumart-ui/cnn/page_1.jpg"
              alt="147 CNN Reporter Portraits Master Collage"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col items-start gap-4 md:col-span-7">
            <h3 className="text-2xl font-extrabold text-[#211812]">The 147 Portrait Exhibition</h3>
            <p className="text-sm leading-7 text-[#211812]/85 sm:text-base">
              Each portrait was created by hand using recycled paper and canvas in Ijora Badia, Lagos.
              The collection celebrates fearless journalism for My Freedom Day. Acquiring an artwork
              or donating funds PET-bottle classroom construction across Nigeria.
            </p>
            <Link
              href="/donate"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#E86E4C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D85D3B]"
            >
              Support the Exhibition
            </Link>
          </div>
        </div>

        {/* Reporter Portrait Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((reporter) => (
            <article
              key={reporter.id}
              onClick={() => setSelectedReporter(reporter)}
              className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-[#211812]/40 hover:shadow-md"
            >
              <div>
                <div className="relative mb-4 aspect-[4/5] w-full overflow-hidden rounded-lg border border-zinc-100 bg-zinc-50">
                  <Image
                    src={reporter.portraitImage}
                    alt={`${reporter.name} recycled collage portrait`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <h4 className="text-base font-bold text-[#211812]">{reporter.name}</h4>
                <p className="mb-3 line-clamp-1 text-xs text-[#211812]/65">{reporter.role}</p>
                <p className="mb-4 line-clamp-3 text-xs italic leading-relaxed text-[#211812]/80">
                  &ldquo;{reporter.quote}&rdquo;
                </p>
              </div>
              <div className="flex items-center justify-end border-t border-zinc-100 pt-3 text-xs">
                <span className="font-semibold text-[#E86E4C] underline underline-offset-2">
                  View Letter →
                </span>
              </div>
            </article>
          ))}
        </div>

        {!searchTerm && filtered.length > 8 && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="rounded-full border border-[#211812] px-6 py-2.5 text-sm font-bold text-[#211812] transition-colors hover:bg-[#211812] hover:text-white"
            >
              {showAll ? 'Show fewer portraits' : `View all ${filtered.length} CNN portraits`}
            </button>
          </div>
        )}
      </div>

      {/* Letter Modal */}
      {selectedReporter && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedReporter(null); }}
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 text-[#211812] shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#E86E4C]">My Freedom Day · Thank You Letter</p>
                <h3 className="mt-1 text-2xl font-extrabold">{selectedReporter.name}</h3>
                <p className="text-sm text-[#211812]/65">{selectedReporter.role}</p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedReporter(null)}
                className="grid h-9 w-9 place-items-center rounded-full border border-zinc-300 text-lg hover:bg-zinc-100"
              >
                ×
              </button>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-[220px_1fr]">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-zinc-200">
                <Image
                  src={selectedReporter.portraitImage}
                  alt={selectedReporter.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-between">
                <div>
                  <p className="text-sm font-semibold">Dear {selectedReporter.name},</p>
                  <p className="mt-3 text-sm leading-7 text-[#211812]/85">{selectedReporter.quote}</p>
                  <p className="mt-5 text-xs font-semibold text-[#211812]/70">
                    With gratitude,<br />
                    Slum Art PET Bottle School · {selectedReporter.location}
                  </p>
                </div>
                <Link
                  href="/donate"
                  className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#E86E4C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D85D3B]"
                >
                  Support Slum Art Schools
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
