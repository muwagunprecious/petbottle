'use client';

import Link from 'next/link';
import { useState } from 'react';
import { JoinNoticeModal } from '@/components/JoinNoticeModal';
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
    slot: 'Featured Film',
    category: 'Movies',
    description: 'Original stories curated inside our member platform.',
    image: '/slumart-ui/pet-school-unveiling-1600.jpg',
  },
  {
    slot: 'Field Documentary',
    category: 'Documentaries',
    description: 'Real PET-bottle schools built across Nigeria.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg',
  },
  {
    slot: 'Studio & Art Tour',
    category: 'Behind the Scenes',
    description: 'Creative culture from the moving campaign vehicle.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
  },
  {
    slot: 'Youth Workshops',
    category: 'Education',
    description: 'Mentoring sessions led by Adetunwase Adenle.',
    image: '/slumart-ui/pet-school-kids.jpg',
  },
];

export function LandingSections({
  contentPreview,
}: {
  contentPreview: PublicContentPreviewItem[];
}) {
  const [showVerifiedDemo, setShowVerifiedDemo] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  return (
    <>
      {/* SECTION 3: WHAT IS THE MOVEMENT — photo-led, max 2 crisp sentences */}
      <section id="story" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white">
              <img
                src="/slumart-ui/pet-school-main.jpg"
                alt="Slum Art Foundation PET-bottle classroom project"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
                <img
                  src="/slumart-ui/pet-school-kids.jpg"
                  alt="Students learning at Slum Art school"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
                <img
                  src="/slumart-ui/gallery/art-1.jpg"
                  alt="Young Nigerian artists portrait showcase"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div id="mission" className="lg:col-span-6">
            <p className="text-sm font-medium text-[#F5A000]">What we are building</p>
            <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Art, classrooms, and films together.
            </h2>
            <p className="mt-4 text-base leading-[30px] font-normal text-[#525252]">
              Your membership funds PET-bottle classrooms across Nigeria and unlocks African films and creative tasks.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowNotice(true)}
                className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Join movement
              </button>
              <Link
                href="/donate"
                className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[4px] border border-[#111111] px-5 text-sm font-normal text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                Donate
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CONTENT PREVIEW — large photography thumbnails */}
      <section id="content" className="bg-[#111111] py-[72px] lg:py-[90px] text-white">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#F5A000]">Member cinema</p>
              <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-white">
                Your next favourite story starts here.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowNotice(true)}
              className="inline-flex min-w-[120px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
            >
              Join to watch
            </button>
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

      {/* SECTION 5: HOW MEMBERSHIP WORKS — image on every single step card */}
      <section id="how-it-works" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#F5A000]">Takes under 2 minutes</p>
            <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Four simple steps to unlock.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              {
                step: '1. Join',
                desc: 'Register and pay ₦1,000.',
                img: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM%20(1).jpeg',
              },
              {
                step: '2. Invite',
                desc: 'Share your link on WhatsApp.',
                img: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM%20(2).jpeg',
              },
              {
                step: '3. Complete',
                desc: '3 friends pay ₦1,000 each.',
                img: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.58%20PM.jpeg',
              },
              {
                step: '4. Watch',
                desc: 'Stream movies & open tasks.',
                img: '/slumart-ui/gallery/art-2.jpg',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white"
              >
                <div className="aspect-[16/11] w-full bg-[#FAFAFA]">
                  <img
                    src={item.img}
                    alt={item.step}
                    className="h-full w-full object-cover"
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

      {/* SECTION 6: MEMBERSHIP CTA — Photo + ₦1,000 fee + short line */}
      <section className="bg-[#FAFAFA] py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container">
          <div className="grid items-center overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white lg:grid-cols-12">
            <div className="aspect-[16/10] h-full w-full bg-black lg:col-span-6">
              <img
                src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM%20(1).jpeg"
                alt="Slum Art Foundation community members"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-8 md:p-12 lg:col-span-6">
              <p className="text-sm font-medium text-[#F5A000]">Initial membership fee</p>
              <p className="mt-2 text-[42px] leading-[48px] font-bold text-[#111111]">₦1,000</p>
              <p className="mt-3 text-base leading-[28px] text-[#525252]">
                Pay once, invite 3 paying friends, and open full access to all films and community tasks.
              </p>
              <button
                type="button"
                onClick={() => setShowNotice(true)}
                className="mt-6 inline-flex min-w-[160px] min-h-[48px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Become a member
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: THREE INVITATIONS — Photos + Simple interactive 3-friend check */}
      <section className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
                <img src="/slumart-ui/gallery/art-3.jpg" alt="Member 1" className="aspect-square w-full object-cover" />
              </div>
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
                <img src="/slumart-ui/gallery/art-4.jpg" alt="Member 2" className="aspect-square w-full object-cover" />
              </div>
              <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
                <img src="/slumart-ui/gallery/art-5.jpg" alt="Member 3" className="aspect-square w-full object-cover" />
              </div>
            </div>
            <h2 className="pt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Three friends. Instant unlock.
            </h2>
            <p className="text-base leading-[28px] text-[#525252]">
              Only friends who register through your link and pay ₦1,000 count toward opening your account.
            </p>
          </div>

          <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] pb-4">
              <span className="text-sm font-medium text-[#111111]">Your 3 Friend Slots</span>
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
                    {showVerifiedDemo ? 'Paid ✓' : 'Waiting'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: COMMUNITY GALLERY — Photo-first */}
      <section className="bg-white py-[72px] lg:py-[90px] text-[#111111]">
        <div className="container">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#F5A000]">On the ground</p>
            <h2 className="mt-2 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Real classrooms. Real stories.
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-4">
            {[
              {
                src: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
                caption: 'Moving PET-bottle truck across Nigeria.',
              },
              {
                src: '/slumart-ui/comic-cover.jpg',
                caption: 'The Bottle & The Book visual edition.',
              },
              {
                src: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM.jpeg',
                caption: 'Youth workshops in Lagos.',
              },
              {
                src: '/slumart-ui/gallery/art-6.jpg',
                caption: 'Young Nigerian creators.',
              },
            ].map((photo) => (
              <figure
                key={photo.src}
                className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white"
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="p-3.5 text-xs text-[#525252]">{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* GLIDING COLLAGE PORTRAITS MARKETPLACE */}
      <CollageGlideSection />

      {/* SECTION 9: FINAL PHOTO + YELLOW CTA */}
      <section className="bg-[#F5A000] py-[64px] text-[#111111]">
        <div className="container grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src="/slumart-ui/pet-school-unveiling.jpg"
              alt="Slum Art school unveiling"
              className="aspect-[16/10] w-full rounded-[8px] border border-[#111111]/20 object-cover"
            />
          </div>
          <div className="lg:col-span-7 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-md">
              <h2 className="text-[32px] leading-[38px] font-bold text-[#111111]">
                Ready in 2 minutes.
              </h2>
              <p className="mt-2 text-base text-[#111111]/85">
                Join today, pay ₦1,000, and invite three friends.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNotice(true)}
              className="inline-flex min-w-[140px] min-h-[48px] shrink-0 items-center justify-center rounded-[6px] bg-[#111111] px-7 text-sm font-medium text-white transition hover:bg-[#262626]"
            >
              Get started
            </button>
          </div>
        </div>
      </section>

      <JoinNoticeModal
        open={showNotice}
        onClose={() => setShowNotice(false)}
        targetHref="/register?confirmed=1"
      />
    </>
  );
}
