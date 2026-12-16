import Image from 'next/image';
import Link from 'next/link';

export function ImpactBentoSection() {
  return (
    <section className="bg-[#090B12] py-12 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Top-left large photo card */}
          <div className="relative min-h-[260px] overflow-hidden rounded-3xl border border-white/10 bg-[#121520] sm:min-h-[340px] lg:col-span-8 lg:row-span-2">
            <Image
              src="/slumart-ui/pet-school-unveiling.jpg"
              alt="Slum Art Bottle School unveiling in Lagos"
              fill
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B12]/90 via-[#090B12]/35 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="text-lg font-bold text-white/95 sm:text-xl">Upcycling Waste into Global Exhibitions</p>
              <p className="mt-1 max-w-xl text-xs leading-5 text-white/70 sm:text-sm">
                Community-built PET-bottle classrooms empowering underserved youth across Lagos and beyond.
              </p>
            </div>
          </div>

          {/* Top-right blue highlight card */}
          <div className="flex flex-col justify-between rounded-3xl border border-blue-400/25 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-6 shadow-[0_12px_40px_rgba(37,99,235,0.25)] lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-100/80">Direct Educational Escrow</p>
            <p className="mt-4 text-sm font-medium leading-6 text-white">
              Zero admin overhead taken. Every gift is deployed directly into school fees, books, uniforms, and daily nutrition.
            </p>
          </div>

          {/* Middle-right 4x GWR card */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#10131E] p-6 lg:col-span-4">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-[10px] font-black text-white shadow-lg">
              4× GWR
            </div>
            <div className="mt-8">
              <h3 className="text-xl font-extrabold text-white">4× Guinness World Records</h3>
              <p className="mt-2 text-xs leading-5 text-white/60">
                Trained daily by master artist Adetunwase Adenle, elevating shoreline labor into world-class exhibitions.
              </p>
            </div>
          </div>

          {/* Bottom-left photo card */}
          <Link
            href="/donate"
            className="group relative min-h-[240px] overflow-hidden rounded-3xl border border-white/10 bg-[#121520] lg:col-span-4"
          >
            <Image
              src="/slumart-ui/pet-school-kids.jpg"
              alt="Children learning inside PET-bottle classroom"
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B12]/90 via-[#090B12]/35 to-transparent" />
            <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
              <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-[#111216]">
                50,000+ Bottles
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white/85 text-xs font-black text-[#111216]">
                ↗
              </span>
            </div>
            <div className="absolute bottom-5 left-5 right-5">
              <h3 className="text-xl font-extrabold text-white">Upcycled Into Classrooms</h3>
              <p className="mt-1 text-xs text-white/70">Solar-powered floating academy built from lagoon waste.</p>
            </div>
          </Link>

          {/* Bottom-center 5,000+ stat card */}
          <div className="relative flex flex-col justify-end rounded-3xl border border-white/10 bg-[#10131E] p-7 lg:col-span-4">
            <span className="absolute right-5 top-5 h-2.5 w-2.5 rounded-full bg-[#3B82F6] shadow-[0_0_12px_#3B82F6]" />
            <p className="text-4xl font-extrabold tracking-tight text-[#3B82F6] sm:text-5xl">5,000+</p>
            <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.14em] text-white">CHILDREN ELEVATED</p>
            <p className="mt-2 text-xs leading-5 text-white/60">
              Transitioned off shoreline scrap labor into accredited schools across Lagos.
            </p>
          </div>

          {/* Bottom-right 100% stat card */}
          <div className="flex flex-col justify-end rounded-3xl border border-white/10 bg-[#10131E] p-7 lg:col-span-4">
            <p className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">100%</p>
            <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.14em] text-white">STUDENTS GET EDUCATED</p>
            <p className="mt-2 text-xs leading-5 text-white/60">
              100% of enrolled students get educated with verified year-over-year graduation tracking.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
