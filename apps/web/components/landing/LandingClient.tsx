'use client';

import Link from 'next/link';
import { CollageGlideSection } from '@/components/landing/CollageGlideSection';

const VULNERABLE_COMMUNITY_PHOTOS = [
  {
    src: '/slumart-ui/vulnerable/makoko-children.jpg',
    alt: 'Children inside waterfront shelter in Lagos, Nigeria',
  },
  {
    src: '/slumart-ui/vulnerable/lagos-youth-1.jpg',
    alt: 'Young children standing in an underserved Lagos waterfront community',
  },
  {
    src: '/slumart-ui/vulnerable/makoko-boat-1.jpg',
    alt: 'Child riding wooden boat across Lagos lagoon beside plastic bottles',
  },
  {
    src: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
    alt: 'Slum Art children standing in their Lagos neighborhood',
  },
  {
    src: '/slumart-ui/steps/step-2.jpg',
    alt: 'Young Nigerian girl sitting at a wooden classroom desk',
  },
  {
    src: '/slumart-ui/vulnerable/makoko-boat-2.jpg',
    alt: 'Children paddling boats on Lagos lagoon',
  },
  {
    src: '/slumart-ui/steps/step-4.jpg',
    alt: 'Children sharing crayons on concrete steps in Nigeria',
  },
  {
    src: '/slumart-ui/pet-school-kids.jpg',
    alt: 'Children learning inside a Slum Art PET-bottle classroom',
  },
];

const GLIDING_COMMUNITY_PHOTOS = [...VULNERABLE_COMMUNITY_PHOTOS, ...VULNERABLE_COMMUNITY_PHOTOS];

export function LandingSections() {
  return (
    <>
      {/* SECTION 3: WHO WE ARE — Emotional Slum Art story + Read More -> /about */}
      <section id="story" className="bg-white py-16 lg:py-24 px-4 text-[#111111] border-b border-[#E2E8F0]">
        <div className="container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
              <img
                src="/slumart-ui/programs/community-1.jpg"
                alt="Children in underserved Lagos community"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </div>

          <div id="mission" className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
              Who We Are · Slum Art Foundation
            </span>
            <h2 className="mt-4 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
              Poverty should never steal a child&apos;s canvas.
            </h2>
            <p className="mt-4 text-base sm:text-[1.125rem] leading-[1.6] font-normal text-[#475569]">
              Behind every recycled plastic bottle is a child hoping for a seat in a safe, bright
              classroom. We reach forgotten children through art, music, film, tech, Food Clinic,
              and mentorship — turning forgotten streets into places of dignity and hope.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/join-movement"
                className="inline-flex min-w-[156px] min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A000] focus-visible:ring-offset-2"
              >
                Donate to Join
              </Link>
              <Link
                href="/about"
                className="inline-flex min-w-[144px] min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:border-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A000] focus-visible:ring-offset-2"
              >
                Read more →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: SEND A CHILD TO SCHOOL — GLIDING VULNERABLE COMMUNITY PHOTOS */}
      <section id="content" className="overflow-hidden bg-[#111111] py-16 lg:py-24 text-white">
        <div className="container px-4 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-[2rem] sm:text-[2.75rem] leading-[1.1] tracking-[-0.02em] font-bold text-white">
              Send a Child to School
            </h2>
            <p className="mt-3 text-base sm:text-[1.125rem] leading-[1.6] text-white/80">
              Build 36 PET-bottle schools across Nigeria.
            </p>
          </div>
          <Link
            href="/donate"
            className="inline-flex min-w-[148px] min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-7 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200]"
          >
            Donate
          </Link>
        </div>

        <div className="mt-10 w-full overflow-hidden">
          <div className="collage-glide-track flex w-max gap-5 px-5">
            {GLIDING_COMMUNITY_PHOTOS.map((photo, idx) => (
              <img
                key={`${photo.src}-${idx}`}
                src={photo.src}
                alt={photo.alt}
                className="h-[240px] w-[320px] sm:h-[300px] sm:w-[400px] shrink-0 rounded-xl object-cover object-top"
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: FOUR SIMPLE STEPS PROGRESSION */}
      <section id="how-it-works" className="bg-[#F8FAFC] py-16 lg:py-24 px-4 text-[#111111] border-b border-[#E2E8F0]">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full bg-white border border-[#E2E8F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
                Takes under 2 minutes
              </span>
              <h2 className="mt-3 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
                One small gift. Three friends. A school rises.
              </h2>
            </div>
            <Link
              href="/join-movement"
              className="inline-flex min-w-[152px] min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200]"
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
                className={`relative flex flex-col justify-between rounded-2xl border p-6 ${
                  item.active
                    ? 'border-[#F5A000] bg-white'
                    : 'border-[#E2E8F0] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] text-sm font-bold text-[#F5A000]">
                      {item.num}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.02em] text-[#475569]">
                      Step {item.num}
                    </span>
                  </div>

                  <h3 className="mt-5 text-[1.25rem] sm:text-[1.375rem] leading-[1.2] tracking-[-0.01em] font-semibold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.55] text-[#475569]">{item.desc}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold tracking-[0.01em] ${
                      item.active
                        ? 'bg-[#F5A000] text-[#111111]'
                        : 'bg-[#F1F5F9] text-[#111111]'
                    }`}
                  >
                    {item.cue}
                  </span>
                  {idx < 3 && (
                    <span
                      aria-hidden="true"
                      className="hidden md:inline-flex text-xs font-semibold text-[#475569]"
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

      {/* SECTION 6: ABOUT SLUM ART FOUNDATION + SLUM ART CHILDREN PHOTO */}
      <section className="bg-white py-16 lg:py-24 px-4 text-[#111111] border-b border-[#E2E8F0]">
        <div className="container">
          <div className="grid items-center overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] lg:grid-cols-12">
            <div className="aspect-[16/10] h-full w-full bg-black lg:col-span-6">
              <img
                src="/slumart-ui/pet-school-kids.jpg"
                alt="Slum Art Foundation children learning and painting inside the PET-bottle school"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="p-8 md:p-12 lg:col-span-6">
              <span className="inline-flex items-center rounded-full bg-white border border-[#E2E8F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
                About Slum Art Foundation
              </span>
              <h2 className="mt-4 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
                Every child deserves a safe place to create and belong.
              </h2>
              <p className="mt-3 text-base sm:text-[1.125rem] leading-[1.6] text-[#475569]">
                Slum Art Foundation empowers children and young people in underserved communities
                through visual arts, education, technology, Food Clinic care, and mentorship —
                helping them discover their gifts and shape a brighter future.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex min-w-[160px] min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200]"
                >
                  Read more →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: SLUM ART FOUNDATION MISSION */}
      <section className="bg-[#F8FAFC] py-16 lg:py-24 px-4 text-[#111111] border-b border-[#E2E8F0]">
        <div className="container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
              <img
                src="/slumart-ui/foundation/pet-bottle-wall-team.jpg"
                alt="Slum Art Foundation team at the PET-bottle school in Lagos"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full bg-white border border-[#E2E8F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
              <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
              Adetunwase Adenle · Founder
            </span>
            <h2 className="mt-4 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
              Slum Art turns neglected streets into places of pride.
            </h2>
            <p className="mt-4 text-base sm:text-[1.125rem] leading-[1.6] text-[#475569]">
              Founded by Adetunwase Adenle, Slum Art Foundation believes every child deserves art,
              technology, mentorship, and warm community support.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/join-movement"
                className="inline-flex min-w-[156px] min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200]"
              >
                Donate to Join
              </Link>
              <Link
                href="/about"
                className="inline-flex min-w-[144px] min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:border-[#111111]"
              >
                Our Story →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: ON THE GROUND — SLUM ART PROGRAMS & INITIATIVES */}
      <section className="bg-white py-16 lg:py-24 px-4 text-[#111111]">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#F5A000]" />
                13 programs · 6 community initiatives
              </span>
              <h2 className="mt-3 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
                Real classrooms. Real joy.
              </h2>
            </div>
            <Link
              href="/about"
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-sm font-semibold text-[#111111] transition hover:border-[#111111]"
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
                className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]"
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="aspect-[4/3] w-full object-cover object-top"
                />
                <figcaption className="p-4 text-sm leading-[1.5] text-[#475569]">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* GLIDING COLLAGE PORTRAITS MARKETPLACE */}
      <CollageGlideSection />

      {/* SECTION 9: FINAL EMOTIONAL DONATION BANNER */}
      <section className="bg-[#F5A000] py-16 px-4 text-[#111111]">
        <div className="container grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src="/slumart-ui/pet-school-unveiling.jpg"
              alt="Slum Art school unveiling with smiling children"
              className="aspect-[16/10] w-full rounded-2xl border border-[#111111]/15 object-cover"
            />
          </div>
          <div className="lg:col-span-7 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-md">
              <h2 className="text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
                Give a child hope today.
              </h2>
              <p className="mt-2 text-base leading-[1.6] text-[#111111]/85">
                Donate ₦1,000 a month and invite 3 friends to build 36 schools.
              </p>
            </div>
            <Link
              href="/join-movement"
              className="inline-flex min-w-[168px] min-h-[48px] shrink-0 items-center justify-center rounded-full bg-[#111111] px-7 py-3 text-sm font-semibold tracking-[0.01em] text-white transition hover:bg-[#1E293B]"
            >
              Donate to Join
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
