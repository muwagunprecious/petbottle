'use client';

import Link from 'next/link';
import { CollageGlideSection } from '@/components/landing/CollageGlideSection';

const SLUM_ART_FOUNDATION_CARDS = [
  {
    slot: 'Building Classrooms From Bottles',
    category: 'PET Bottle Schools',
    description:
      'Founder Adetunwase Adenle turning discarded plastic bottles into safe classrooms across Nigeria.',
    image: '/slumart-ui/foundation/pet-bottle-school-founder.jpg',
    imgClass: 'object-cover object-[50%_68%]',
  },
  {
    slot: 'This Painting Has a Future. So Do I.',
    category: 'Art-surance & Talent',
    description:
      'Children and mentors turning youth collage portraits into school funding and hope.',
    image: '/slumart-ui/foundation/youth-collage-future.jpg',
    imgClass: 'object-cover object-top',
  },
  {
    slot: 'Courage Seen Across Lagos',
    category: 'Public Youth Art',
    description:
      'Students standing proud beside their monumental collaborative collage mural.',
    image: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
    imgClass: 'object-cover object-top',
  },
  {
    slot: 'Mentorship, Joy & Dignity',
    category: 'Slum Art Community',
    description:
      'Empowering young dreamers through art, film, tech, Food Clinic, and mentorship.',
    image: '/slumart-ui/foundation/slumart-youth-smile.jpg',
    imgClass: 'object-cover object-top',
  },
];

export function LandingSections() {
  return (
    <>
      {/* SECTION 3: WHO WE ARE — Emotional Slum Art story + Read More -> /about */}
      <section id="story" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white">
              <img
                src="/slumart-ui/programs/community-1.jpg"
                alt="Children in underserved Lagos community"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </div>

          <div id="mission" className="lg:col-span-6">
            <p className="text-sm font-medium text-[#F5A000]">Who We Are · Slum Art Foundation</p>
            <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Poverty should never steal a child&apos;s canvas.
            </h2>
            <p className="mt-4 text-base leading-[30px] font-normal text-[#171717]">
              Behind every recycled plastic bottle is a child hoping for a seat in a safe, bright
              classroom. We reach forgotten children through art, music, film, tech, Food Clinic,
              and mentorship — turning forgotten streets into places of dignity and hope.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex min-w-[140px] min-h-[48px] items-center justify-center rounded-[4px] border border-[#111111] px-5 text-sm font-normal text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                Read more →
              </Link>
              <Link
                href="/join-movement"
                className="inline-flex min-w-[150px] min-h-[48px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Donate to Join
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: SLUM ART FOUNDATION IN ACTION */}
      <section id="content" className="bg-[#111111] py-[72px] lg:py-[90px] text-white">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#F5A000]">Slum Art Foundation</p>
              <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-white">
                Turning overlooked streets into schools, art &amp; brighter futures.
              </h2>
              <p className="mt-3 text-base leading-[28px] text-white/75">
                Led by Adetunwase Adenle, we reach children through PET-bottle classrooms, creative
                arts, Food Clinic, and mentorship.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/about"
                className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[4px] border border-white/60 px-5 text-sm font-normal text-white transition hover:border-[#F5A000] hover:text-[#F5A000]"
              >
                Read about us →
              </Link>
              <Link
                href="/join-movement"
                className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Donate to Join
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SLUM_ART_FOUNDATION_CARDS.map((card) => (
              <div
                key={card.slot}
                className="overflow-hidden rounded-[8px] border border-white/15 bg-[#171717]"
              >
                <div className="aspect-[16/11] overflow-hidden bg-black">
                  <img
                    src={card.image}
                    alt={`${card.category} — ${card.slot}`}
                    className={`h-full w-full ${card.imgClass}`}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-[#F5A000]">{card.category}</p>
                  <h3 className="mt-1 text-base font-medium text-white">{card.slot}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">{card.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: FOUR SIMPLE STEPS PROGRESSION */}
      <section id="how-it-works" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#F5A000]">Takes under 2 minutes</p>
              <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
                One small gift. Three friends. A school rises.
              </h2>
            </div>
            <Link
              href="/join-movement"
              className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
            >
              Start Step 1 →
            </Link>
          </div>

          <div className="relative mt-10 grid gap-5 md:grid-cols-4">
            {[
              {
                num: '01',
                title: 'Donate ₦1,000',
                desc: 'Give ₦1,000/month or ₦12,000/year.',
                cue: '₦1,000 · Initial Gift',
                active: true,
              },
              {
                num: '02',
                title: 'Invite 3 Friends',
                desc: 'Get your personal invite link right away.',
                cue: 'Share WhatsApp Link',
                active: false,
              },
              {
                num: '03',
                title: '3 Friends Donate',
                desc: 'Each friend gives ₦1,000 through your link.',
                cue: '1 ✓ · 2 ✓ · 3 ✓',
                active: false,
              },
              {
                num: '04',
                title: 'Unlock & Build',
                desc: 'Videos & tasks open. Schools rise.',
                cue: 'Account Unlocked',
                active: true,
              },
            ].map((item, idx) => (
              <div
                key={item.num}
                className={`relative flex flex-col justify-between rounded-[8px] border p-6 ${
                  item.active
                    ? 'border-[#F5A000] bg-[#FAFAFA]'
                    : 'border-[#e5e7eb] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] text-sm font-bold text-[#F5A000]">
                      {item.num}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#525252]">
                      Step {item.num}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-[#111111]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252]">{item.desc}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#e5e7eb] pt-4">
                  <span
                    className={`rounded-[4px] px-2.5 py-1 text-xs font-medium ${
                      item.active
                        ? 'bg-[#F5A000] text-[#111111]'
                        : 'bg-[#111111] text-white'
                    }`}
                  >
                    {item.cue}
                  </span>
                  {idx < 3 && (
                    <span
                      aria-hidden="true"
                      className="hidden md:inline-flex text-sm font-bold text-[#F5A000]"
                    >
                      Next →
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: DONATE TO SLUM ART FOUNDATION */}
      <section className="bg-[#FAFAFA] py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container">
          <div className="grid items-center overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white lg:grid-cols-12">
            <div className="aspect-[16/10] h-full w-full bg-black lg:col-span-6">
              <img
                src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg"
                alt="Slum Art Foundation community children"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-8 md:p-12 lg:col-span-6">
              <p className="text-sm font-medium text-[#F5A000]">Support Slum Art Foundation</p>
              <p className="mt-2 text-[34px] leading-[40px] font-bold text-[#111111]">
                ₦1,000 / month <span className="text-lg font-normal text-[#525252]">or ₦12,000 / yr</span>
              </p>
              <p className="mt-3 text-base leading-[28px] text-[#525252]">
                Your donation funds Slum Art programs — feeding children at Food Clinic, putting
                art and tech tools in their hands, and building safe classrooms.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/join-movement"
                  className="inline-flex min-w-[160px] min-h-[48px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
                >
                  Donate Now →
                </Link>
                <Link
                  href="/about"
                  className="inline-flex min-w-[140px] min-h-[48px] items-center justify-center rounded-[4px] border border-[#111111] px-5 text-sm font-normal text-[#111111] transition hover:bg-[#111111] hover:text-white"
                >
                  About Slum Art
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: SLUM ART FOUNDATION MISSION & PROGRAMS */}
      <section className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white">
              <img
                src="/slumart-ui/foundation/pet-bottle-wall-team.jpg"
                alt="Slum Art Foundation team at the PET-bottle school in Lagos"
                className="aspect-[16/10] w-full object-cover object-top"
              />
            </div>
            <h2 className="pt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Slum Art turns neglected streets into places of pride.
            </h2>
            <p className="text-base leading-[28px] text-[#525252]">
              Founded by Adetunwase Adenle, Slum Art Foundation believes every child deserves art,
              technology, mentorship, and warm community support.
            </p>
          </div>

          <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] pb-4">
              <span className="text-sm font-medium text-[#111111]">How Slum Art Works On The Ground</span>
              <Link
                href="/about"
                className="inline-flex min-h-[36px] items-center justify-center rounded-[4px] border border-[#111111] px-3 text-xs text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                Read more →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {[
                {
                  num: '01',
                  title: '13 Creative & Tech Programs',
                  detail: 'Slum Art, Music, Film, Dance, Animation, Fashion, Design & Slum Tech.',
                },
                {
                  num: '02',
                  title: '6 Community Care Initiatives',
                  detail: 'Food Clinic meals, Hair-Port, Jollof Rice Party, Garri Fiesta & Mentorship.',
                },
                {
                  num: '03',
                  title: 'PET-Bottle Classrooms & Community',
                  detail: 'Donate ₦1,000 and invite 3 caring friends to help build 36 schools across Nigeria.',
                },
              ].map((pillar) => (
                <div
                  key={pillar.num}
                  className="flex items-start gap-3.5 rounded-[8px] border border-[#e5e7eb] bg-white px-4 py-3.5"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-[#F5A000]">
                    {pillar.num}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#111111]">{pillar.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#525252]">{pillar.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: ON THE GROUND — SLUM ART PROGRAMS & INITIATIVES */}
      <section className="bg-white py-[72px] lg:py-[90px] text-[#111111]">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#F5A000]">13 programs · 6 community initiatives</p>
              <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
                Real classrooms. Real joy.
              </h2>
            </div>
            <Link
              href="/about"
              className="text-sm font-medium text-[#111111] underline underline-offset-4 hover:text-[#F5A000]"
            >
              See all 19 initiatives →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-4">
            {[
              {
                src: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
                caption: 'Slum Art PET-bottle truck reaching underserved neighbourhoods.',
              },
              {
                src: '/slumart-ui/programs/community-1.jpg',
                caption: 'Food Clinic, Hair-Port, and care for children in Lagos.',
              },
              {
                src: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM.jpeg',
                caption: 'Visual arts, music, dance, and mentorship inside safe spaces.',
              },
              {
                src: '/slumart-ui/gallery/art-6.jpg',
                caption: 'Art-surance turns youth portraits into classrooms.',
              },
            ].map((photo) => (
              <figure
                key={photo.src}
                className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white"
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="aspect-[4/3] w-full object-cover object-top"
                />
                <figcaption className="p-3.5 text-xs text-[#525252]">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* GLIDING COLLAGE PORTRAITS MARKETPLACE */}
      <CollageGlideSection />

      {/* SECTION 9: FINAL EMOTIONAL DONATION BANNER */}
      <section className="bg-[#F5A000] py-[64px] text-[#111111]">
        <div className="container grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src="/slumart-ui/pet-school-unveiling.jpg"
              alt="Slum Art school unveiling with smiling children"
              className="aspect-[16/10] w-full rounded-[8px] border border-[#111111]/20 object-cover"
            />
          </div>
          <div className="lg:col-span-7 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-md">
              <h2 className="text-[32px] leading-[38px] font-bold text-[#111111]">
                Give a child hope today.
              </h2>
              <p className="mt-2 text-base text-[#111111]/85">
                Donate ₦1,000 a month and invite 3 friends to build 36 schools.
              </p>
            </div>
            <Link
              href="/join-movement"
              className="inline-flex min-w-[160px] min-h-[48px] shrink-0 items-center justify-center rounded-[6px] bg-[#111111] px-7 text-sm font-medium text-white transition hover:bg-[#262626]"
            >
              Donate to Join
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
