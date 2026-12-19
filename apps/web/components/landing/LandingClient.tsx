'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CollageGlideSection } from '@/components/landing/CollageGlideSection';

export interface PublicContentPreviewItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  content_type: string;
  thumbnail_url: string | null;
  duration_seconds: number;
  categoryName: string;
}

const ADMIN_PREVIEW_SLOTS = [
  {
    slot: 'Voices From The Classroom',
    category: 'Slum Film',
    description: 'Stories shot by young filmmakers inside underserved streets.',
    image: '/slumart-ui/pet-school-unveiling-1600.jpg',
  },
  {
    slot: 'Building With Bottles',
    category: 'Documentaries',
    description: 'How discarded plastic becomes a child’s safe school.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg',
  },
  {
    slot: 'Music, Dance & Paint',
    category: 'Slum Art & Culture',
    description: 'Behind-the-scenes joy from youth art and Food Clinic days.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
  },
  {
    slot: 'Mentors & Dreams',
    category: 'Mentorship',
    description: 'Adetunwase Adenle guiding the next generation of creators.',
    image: '/slumart-ui/pet-school-kids.jpg',
  },
];

export function LandingSections({
  contentPreview,
}: {
  contentPreview: PublicContentPreviewItem[];
}) {
  const [showVerifiedDemo, setShowVerifiedDemo] = useState(false);

  return (
    <>
      {/* SECTION 3: WHO WE ARE — Emotional Slum Art story + Read More -> /about */}
      <section id="story" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white">
              <img
                src="/slumart-ui/programs/community-1.jpg"
                alt="Children in underserved Lagos community"
                className="aspect-[16/10] w-full object-cover object-top"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
                <img
                  src="/slumart-ui/pet-school-kids.jpg"
                  alt="Students learning in Slum Art classroom"
                  className="aspect-[16/10] w-full object-cover object-top"
                />
              </div>
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
                <img
                  src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM%20(1).jpeg"
                  alt="Adetunwase Adenle at Slum Art PET-bottle school"
                  className="aspect-[16/10] w-full object-cover object-top"
                />
              </div>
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

      {/* SECTION 4: CONTENT PREVIEW */}
      <section id="content" className="bg-[#111111] py-[72px] lg:py-[90px] text-white">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#F5A000]">Member cinema</p>
              <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-white">
                Stories of courage, filmed by our youth.
              </h2>
            </div>
            <Link
              href="/join-movement"
              className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
            >
              Donate to watch
            </Link>
          </div>

          {contentPreview.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {contentPreview.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-[8px] border border-white/15 bg-[#171717]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-black">
                    <img
                      src={item.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#F5A000]">{item.categoryName}</p>
                    <h3 className="mt-1 text-lg font-medium text-white">{item.title}</h3>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ADMIN_PREVIEW_SLOTS.map((slot) => (
                <div
                  key={slot.slot}
                  className="overflow-hidden rounded-[8px] border border-white/15 bg-[#171717]"
                >
                  <div className="aspect-[16/11] overflow-hidden bg-black">
                    <img
                      src={slot.image}
                      alt={slot.category}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-medium text-[#F5A000]">{slot.category}</p>
                    <h3 className="mt-1 text-base font-medium text-white">{slot.slot}</h3>
                    <p className="mt-1 text-xs text-white/70">{slot.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: FOUR SIMPLE STEPS WITH SLUM CHILDREN PHOTOS */}
      <section id="how-it-works" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#F5A000]">Takes under 2 minutes</p>
            <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              One small gift. Three friends. A school rises.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              {
                step: '1. Donate ₦1,000',
                desc: 'Give ₦1,000/month or ₦12,000/year.',
                img: '/slumart-ui/steps/step-1.jpg',
              },
              {
                step: '2. Invite 3',
                desc: 'Share your link with caring friends.',
                img: '/slumart-ui/steps/step-4.jpg',
              },
              {
                step: '3. Friends Donate',
                desc: '3 friends donate ₦1,000 each.',
                img: '/slumart-ui/steps/step-3.jpg',
              },
              {
                step: '4. Watch & Care',
                desc: 'Movies & community tasks open.',
                img: '/slumart-ui/steps/step-2.jpg',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white"
              >
                <div className="aspect-[4/3] w-full bg-[#FAFAFA]">
                  <img
                    src={item.img}
                    alt={item.step}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-medium text-[#111111]">{item.step}</h3>
                  <p className="mt-1 text-sm text-[#525252]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: DONATE TO A SUBSCRIPTION */}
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
              <p className="text-sm font-medium text-[#F5A000]">1. Donate to a Subscription</p>
              <p className="mt-2 text-[34px] leading-[40px] font-bold text-[#111111]">
                ₦1,000 / month <span className="text-lg font-normal text-[#525252]">or ₦12,000 / yr</span>
              </p>
              <p className="mt-3 text-base leading-[28px] text-[#525252]">
                Your monthly donation puts crayons, mentors, and bricks of plastic bottles into a
                child&apos;s hands.
              </p>
              <Link
                href="/join-movement"
                className="mt-6 inline-flex min-w-[160px] min-h-[48px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Donate Now →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: BUILD A COMMUNITY — 36 PET-BOTTLE SCHOOLS */}
      <section className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white">
              <img
                src="/slumart-ui/pet-school-main.jpg"
                alt="Slum Art PET-bottle classroom built for Nigerian children"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <h2 className="pt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Build 36 schools with 3 friends.
            </h2>
            <p className="text-base leading-[28px] text-[#525252]">
              We would love to build a loving community — invite 3 friends to donate ₦1,000 to make
              building 36 PET-bottle schools across Nigeria happen.
            </p>
          </div>

          <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] pb-4">
              <span className="text-sm font-medium text-[#111111]">Your 3 Community Friends</span>
              <button
                type="button"
                onClick={() => setShowVerifiedDemo((v) => !v)}
                className="inline-flex min-h-[36px] items-center justify-center rounded-[4px] border border-[#111111] px-3 text-xs text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                {showVerifiedDemo ? 'Show Waiting' : 'Show Unlocked'}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className={`flex items-center justify-between rounded-[8px] border px-4 py-3.5 ${
                    showVerifiedDemo ? 'border-[#F5A000] bg-white' : 'border-[#e5e7eb] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-[#F5A000]">
                      {slot}
                    </span>
                    <span className="text-sm font-medium text-[#111111]">Friend {slot}</span>
                  </div>
                  <span
                    className={`rounded-[4px] px-2.5 py-1 text-xs font-medium ${
                      showVerifiedDemo
                        ? 'bg-[#F5A000] text-[#111111]'
                        : 'border border-[#e5e7eb] bg-[#FAFAFA] text-[#525252]'
                    }`}
                  >
                    {showVerifiedDemo ? 'Donated ✓' : 'Waiting'}
                  </span>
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
