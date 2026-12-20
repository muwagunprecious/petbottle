'use client';

import Link from 'next/link';
import { CollageGlideSection } from '@/components/landing/CollageGlideSection';
import { CnnStoryVideoSection } from '@/components/landing/CnnStoryVideoSection';

const PET_SCHOOL_GLIDE_PHOTOS = [
  {
    src: '/slumart-ui/pet-glide/pet-9.jpg',
    alt: 'Children seated inside a full PET-bottle classroom in Nigeria',
  },
  {
    src: '/slumart-ui/pet-glide/pet-4.jpg',
    alt: 'Mobile PET-bottle classroom vehicle side view',
  },
  {
    src: '/slumart-ui/pet-glide/pet-2.jpg',
    alt: 'Adetunwase Adenle in hard hat in front of Build With Me PET-bottle wall',
  },
  {
    src: '/slumart-ui/pet-glide/pet-10.jpg',
    alt: 'Slum Art mentors and artists standing with paintings outside the PET-bottle school',
  },
  {
    src: '/slumart-ui/pet-glide/pet-5.jpg',
    alt: 'Mobile PET-bottle classroom vehicle front and side view',
  },
  {
    src: '/slumart-ui/pet-glide/pet-8.jpg',
    alt: 'Adetunwase Adenle standing before massive mountain of recycled PET bottles',
  },
  {
    src: '/slumart-ui/pet-glide/pet-1.jpg',
    alt: 'Slum Art PET-bottle school built with recycled bottles and yellow tricycle front',
  },
  {
    src: '/slumart-ui/pet-glide/pet-6.jpg',
    alt: 'Mobile PET-bottle classroom vehicle rear recycled wall view',
  },
  {
    src: '/slumart-ui/pet-glide/pet-3.jpg',
    alt: 'Adetunwase Adenle in hard hat in front of 36 PET Bottle Schools Across Nigeria sign',
  },
  {
    src: '/slumart-ui/pet-glide/pet-7.jpg',
    alt: 'Mobile PET-bottle classroom vehicle front view',
  },
];

const GLIDING_PET_SCHOOL_PHOTOS = [...PET_SCHOOL_GLIDE_PHOTOS, ...PET_SCHOOL_GLIDE_PHOTOS];

export function LandingSections() {
  return (
    <>
      {/* SECTION 3: STORY — Collage Grid + Slum Art Impact Card */}
      <section id="story" className="bg-white py-16 lg:py-24 px-4 text-[#111111] border-b border-[#E2E8F0]">
        <div className="container grid items-stretch gap-8 lg:gap-10 lg:grid-cols-12">
          {/* Left Collage Grid matching reference layout */}
          <div className="lg:col-span-6 flex flex-col justify-center gap-4">
            <div className="w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
              <img
                src="/slumart-ui/story-pet-school.jpg"
                alt="Slum Art PET-bottle classroom built from recycled bottles"
                className="aspect-[16/10] w-full object-cover object-[50%_45%]"
              />
            </div>

            <div className="grid grid-cols-12 items-stretch gap-4">
              <div className="col-span-9 sm:col-span-10 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                <img
                  src="/slumart-ui/story-children-art.jpg"
                  alt="Adetunwase Adenle and Slum Art children holding recycled collage art"
                  className="h-full min-h-[220px] sm:min-h-[260px] w-full aspect-[4/3] object-cover object-[50%_22%]"
                />
              </div>

              <div className="col-span-3 sm:col-span-2 flex flex-col items-center justify-center gap-4 rounded-xl bg-[#F5A000] px-2 py-5 text-[#111111]">
                <span className="[writing-mode:vertical-rl] rotate-180 text-sm sm:text-base font-bold leading-none tracking-[0.01em] text-[#111111]">
                  Creative Programs
                </span>
                <span className="[writing-mode:vertical-rl] rotate-180 text-3xl sm:text-[2.4rem] font-extrabold leading-none text-[#111111]">
                  13+
                </span>
              </div>
            </div>
          </div>

          {/* Right Editorial Summary Card */}
          <div
            id="mission"
            className="lg:col-span-6 flex flex-col justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8 lg:p-10"
          >
            <h2 className="text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
              Poverty should never steal a child&apos;s canvas.
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-[1.65] font-normal text-[#475569]">
              Behind every recycled plastic bottle is a child hoping for a seat in a safe, bright
              classroom. We reach forgotten children through art, music, film, tech, Food Clinic,
              and mentorship — turning forgotten streets into places of dignity and hope.
            </p>

            {/* Two-column highlight row */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                <span className="text-sm font-semibold leading-snug text-[#111111]">
                  Make Your Donation Today
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                  </svg>
                </span>
                <span className="text-sm font-semibold leading-snug text-[#111111]">
                  Send a Gift for Children
                </span>
              </div>
            </div>

            {/* Concise impact checkmarks */}
            <ul className="mt-5 space-y-2.5 text-sm text-[#475569]">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F5A000] text-[#111111]">
                  <svg className="h-2.5 w-2.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5l3 3 6-6" />
                  </svg>
                </span>
                <span>13 creative &amp; tech programs for underserved youth</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F5A000] text-[#111111]">
                  <svg className="h-2.5 w-2.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5l3 3 6-6" />
                  </svg>
                </span>
                <span>6 community care initiatives including Food Clinic</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#F5A000] text-[#111111]">
                  <svg className="h-2.5 w-2.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5l3 3 6-6" />
                  </svg>
                </span>
                <span>Building 36 PET-bottle classrooms across Nigeria</span>
              </li>
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex min-w-[144px] min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:bg-[#E09200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A000] focus-visible:ring-offset-2"
              >
                Read More →
              </Link>
              <Link
                href="/join-movement"
                className="inline-flex min-w-[156px] min-h-[46px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-6 py-3 text-sm font-semibold tracking-[0.01em] text-[#111111] transition hover:border-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A000] focus-visible:ring-offset-2"
              >
                Donate to Join
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 (VIDEO): CNN INTERNATIONAL STORY VIDEO */}
      <CnnStoryVideoSection />

      {/* SECTION 4: BUILDING PET-BOTTLE SCHOOLS — GLIDING VULNERABLE COMMUNITY PHOTOS */}
      <section id="content" className="overflow-hidden bg-[#111111] py-16 lg:py-24 text-white">
        <div className="container px-4 text-center">
          <div className="mx-auto max-w-3xl">
            <img
              src="/slumart-ui/gwr-official-attempt-white.png"
              alt="Guinness World Records Official Attempt"
              className="mx-auto mb-3 h-28 sm:h-32 w-auto object-contain"
            />
            <h2 className="text-[2rem] sm:text-[2.75rem] leading-[1.1] tracking-[-0.02em] font-bold text-white">
              Building PET-bottle schools across Nigeria.
            </h2>
            <p className="mt-3 text-base sm:text-[1.125rem] leading-[1.6] text-white/80">
              Every child deserves a safe place to learn and dream. Join us in our Guinness World
              Records attempt to build PET-bottle schools across all 36 states of Nigeria, turning
              waste into classrooms and hope into a brighter future for thousands of children
            </p>
          </div>

          <div className="mt-7 flex items-center justify-center">
            <Link
              href="/donate"
              className="inline-flex min-w-[148px] min-h-[48px] items-center justify-center rounded-full border border-white bg-transparent px-7 py-3 text-sm sm:text-base font-semibold tracking-[0.01em] text-white transition hover:bg-white hover:text-[#111111] active:bg-white active:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Donate
            </Link>
          </div>
        </div>

        <div className="mt-10 w-full overflow-hidden">
          <div className="collage-glide-track flex w-max gap-5 px-5">
            {GLIDING_PET_SCHOOL_PHOTOS.map((photo, idx) => (
              <img
                key={`${photo.src}-${idx}`}
                src={photo.src}
                alt={photo.alt}
                className="h-[320px] w-[250px] sm:h-[370px] sm:w-[290px] shrink-0 rounded-xl object-cover object-center"
              />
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

      {/* SECTION 8: ON THE GROUND — ASYMMETRIC EDITORIAL SHOWCASE */}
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
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#CBD5E1] bg-white px-5 text-sm font-semibold text-[#111111] transition hover:border-[#111111]"
            >
              See all 19 initiatives →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Left Dominant Featured Bento Card */}
            <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] lg:col-span-7">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#111111]">
                <img
                  src="/slumart-ui/foundation/youth-collage-future.jpg"
                  alt="Slum Art youth and mentors presenting framed collage art"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="p-6 sm:p-8">
                <span className="inline-flex items-center rounded-full bg-[#F5A000] px-3 py-1 text-xs font-semibold text-[#111111]">
                  13 Creative &amp; Tech Programs
                </span>
                <h3 className="mt-3 text-[1.375rem] sm:text-[1.625rem] leading-[1.2] font-bold tracking-[-0.015em] text-[#111111]">
                  Art-surance, Film, Design &amp; Coding for Every Child
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-[1.6] text-[#475569]">
                  Slum Art, Music, Film, Dance, Photography, Skate, Poetry, Fashion, Animation,
                  Theatre, Designs, Evangelism &amp; Slum Tech.
                </p>
              </div>
            </article>

            {/* Right Stacked Spotlight Pair */}
            <div className="grid gap-6 lg:col-span-5">
              <article className="grid overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] sm:grid-cols-12">
                <div className="aspect-[4/3] sm:aspect-auto sm:col-span-5 overflow-hidden bg-[#111111]">
                  <img
                    src="/slumart-ui/pet-school-main.jpg"
                    alt="Student inside the Slum Art PET Bottle School in Ijora Badia, Lagos"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-5 sm:col-span-7 flex flex-col justify-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">
                    Ijora Badia, Lagos
                  </p>
                  <h3 className="mt-1.5 text-lg leading-[1.25] font-bold text-[#111111]">
                    Slum Art PET Bottle School
                  </h3>
                  <p className="mt-2 text-sm leading-[1.5] text-[#475569]">
                    Recycled plastic bottles turned into a bright, lasting school for children in Ijora Badia.
                  </p>
                </div>
              </article>

              <article className="grid overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#111111] text-white sm:grid-cols-12">
                <div className="aspect-[4/3] sm:aspect-auto sm:col-span-5 overflow-hidden bg-black">
                  <img
                    src="/slumart-ui/foundation/slumart-youth-smile.jpg"
                    alt="Smiling Slum Art youth mentor"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-5 sm:col-span-7 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#F5A000]">
                      6 Community Care Initiatives
                    </p>
                    <h3 className="mt-1.5 text-lg leading-[1.25] font-bold text-white">
                      Food Clinic, Hair-Port &amp; Mentorship
                    </h3>
                    <p className="mt-2 text-sm leading-[1.5] text-white/75">
                      Warm meals, dignity care, Jollof Rice Party, Garri Fiesta &amp; mentorship.
                    </p>
                  </div>
                  <Link
                    href="/donate"
                    className="mt-4 inline-flex w-fit items-center rounded-full bg-[#F5A000] px-4 py-2 text-xs font-semibold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Support a child →
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* GLIDING COLLAGE PORTRAITS MARKETPLACE */}
      <CollageGlideSection />

      {/* SECTION 9: FINAL EMOTIONAL DONATION BANNER (HERO-INSPIRED) */}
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
              <p className="text-xs font-semibold uppercase tracking-[0.02em] text-[#111111]/80">
                Guinness World Records · Official Attempt
              </p>
              <h2 className="mt-2 text-[1.75rem] sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] font-bold text-[#111111]">
                Unlock a Child&apos;s Greatness Today.
              </h2>
              <p className="mt-2 text-base leading-[1.6] text-[#111111]/85">
                Every child deserves the chance to become great — your support helps build 36 schools across Nigeria.
              </p>
            </div>
            <Link
              href="/join-movement"
              className="inline-flex min-w-[172px] min-h-[48px] shrink-0 items-center justify-center rounded-full bg-[#111111] px-7 py-3 text-sm font-semibold tracking-[0.01em] text-white transition hover:bg-[#1E293B]"
            >
              Join &amp; Donate →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
