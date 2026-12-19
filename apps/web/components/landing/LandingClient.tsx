'use client';

import Link from 'next/link';
import { useState } from 'react';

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
    slot: 'Featured Film Slot',
    category: 'Movies',
    description:
      'Flagship African creative feature uploaded and published from the Administrator Dashboard.',
    image: '/slumart-ui/pet-school-unveiling-1600.jpg',
  },
  {
    slot: 'Documentary Series Slot',
    category: 'Documentaries',
    description:
      'Field documentary episodes capturing Slum Art PET-bottle school builds across Nigeria.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg',
  },
  {
    slot: 'Creative Culture Slot',
    category: 'Behind the Scenes',
    description:
      'Studio dispatches, visual anthology sessions, and moving campaign footage.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
  },
  {
    slot: 'Education & Workshops Slot',
    category: 'Creative Education',
    description:
      'Storytelling workshops and youth mentoring programmes curated by Adetunwase Adenle.',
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
      {/* SECTION 3: WHAT IS THE MOVEMENT (White surface, generous whitespace) */}
      <section id="story" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white">
              <img
                src="/slumart-ui/pet-school-main.jpg"
                alt="Slum Art Foundation PET-bottle classroom project"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between border-t border-[#e5e7eb] px-5 py-3.5 text-xs text-[#525252]">
                <span className="font-medium text-[#111111]">Adetunwase Adenle · Slum Art Foundation</span>
                <span>Lagos &amp; 36 States</span>
              </div>
            </div>
          </div>

          <div id="mission" className="lg:col-span-6">
            <p className="text-sm font-medium text-[#F5A000]">What we are building</p>
            <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Join something bigger than yourself.
            </h2>
            <p className="mt-5 text-base leading-[34px] font-normal text-[#525252]">
              Every membership powers original African storytelling, documentary cinema, and
              grassroots education across Nigeria — uniting art, recycled PET-bottle classrooms,
              and a member-led creative community.
            </p>

            <div className="mt-8 space-y-5 border-t border-[#e5e7eb] pt-6">
              {[
                {
                  title: 'Exclusive digital cinema & stories',
                  text: 'Stream curated films, field documentaries, and creative lessons once your membership activates.',
                },
                {
                  title: 'Community-powered action',
                  text: 'Connect directly with a nationwide movement supporting PET-bottle classrooms.',
                },
                {
                  title: 'Dedicated Task Centre briefs',
                  text: 'Receive curated creative assignments and collaborate directly with campaign administrators.',
                },
              ].map((b) => (
                <div key={b.title} className="flex gap-3.5">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#F5A000]" />
                  <div>
                    <h3 className="text-base font-medium text-[#111111]">{b.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#525252]">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/story"
                className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[4px] border border-[#111111] px-5 text-sm font-normal text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                Who we are
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Donate
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CONTENT PREVIEW (Black surface contrast band) */}
      <section id="content" className="bg-[#111111] py-[72px] lg:py-[90px] text-white">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-[#F5A000]">Member streaming catalog</p>
              <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-white">
                Your next favourite story starts here.
              </h2>
            </div>
            <Link
              href="/register"
              className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
            >
              Join to unlock
            </Link>
          </div>

          {contentPreview.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {contentPreview.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-[8px] border border-white/15 bg-[#171717]"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-black">
                    <img
                      src={item.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-xs text-[#F5A000]">
                      <span>{item.categoryName}</span>
                      <span>
                        {item.duration_seconds > 0
                          ? `${Math.round(item.duration_seconds / 60)} min`
                          : 'Feature'}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[20px] leading-[26px] font-medium text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/75 line-clamp-2">
                      {item.description}
                    </p>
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
                  <div className="aspect-[16/10] overflow-hidden bg-black">
                    <img
                      src={slot.image}
                      alt={slot.category}
                      className="h-full w-full object-cover opacity-85"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-medium text-[#F5A000]">
                      {slot.category} · Admin Placeholder
                    </p>
                    <h3 className="mt-1.5 text-base font-medium text-white">{slot.slot}</h3>
                    <p className="mt-1.5 text-sm leading-5 text-white/70">{slot.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: HOW MEMBERSHIP WORKS */}
      <section id="how-it-works" className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#F5A000]">How membership works</p>
            <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Four steps to your membership.
            </h2>
            <p className="mt-4 text-base leading-[32px] text-[#525252]">
              Every condition is clearly stated upfront before you pay. Dashboard streaming unlocks
              once your initial payment and three paid referrals are verified.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-4">
            {[
              {
                step: 'Step 01',
                title: 'Join',
                desc: 'Register your account and complete your initial ₦1,000 membership payment.',
              },
              {
                step: 'Step 02',
                title: 'Invite',
                desc: 'Receive your unique referral link right after server payment verification.',
              },
              {
                step: 'Step 03',
                title: 'Complete',
                desc: 'Three friends register through your link and complete their qualifying ₦1,000 payment.',
              },
              {
                step: 'Step 04',
                title: 'Unlock',
                desc: 'Your membership activates automatically and opens the streaming library & task centre.',
              },
            ].map((item, idx) => (
              <div
                key={item.step}
                className="rounded-[8px] border border-[#e5e7eb] bg-white p-5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#525252]">{item.step}</span>
                  {idx === 3 && (
                    <span className="rounded-[4px] bg-[#F5A000] px-2 py-0.5 font-medium text-[#111111]">
                      Active
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-[25px] leading-[30px] font-medium text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-[#525252]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: THE MEMBERSHIP CTA */}
      <section className="bg-[#FAFAFA] py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container">
          <div className="grid items-center gap-[44px] rounded-[8px] border border-[#e5e7eb] bg-white p-8 md:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#F5A000]">Membership entry</p>
              <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
                Ready to enter the movement?
              </h2>
              <p className="mt-4 max-w-xl text-base leading-[32px] text-[#525252]">
                Your ₦1,000 initial payment activates your referral portal and supports Slum Art
                Foundation creative initiatives. Invite three paying participants to unlock the
                streaming dashboard and task centre.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm text-[#525252]">
                <span className="rounded-[4px] border border-[#e5e7eb] px-3 py-1">
                  Server-verified Paystack checkout
                </span>
                <span className="rounded-[4px] border border-[#e5e7eb] px-3 py-1">
                  3 paid referrals unlock streaming
                </span>
              </div>
            </div>

            <div className="rounded-[8px] border border-[#e5e7eb] bg-[#111111] p-8 text-white lg:col-span-5">
              <p className="text-xs text-[#F5A000]">Initial membership fee</p>
              <p className="mt-2 text-[38px] leading-[46px] font-bold text-white">₦1,000</p>
              <p className="mt-2 text-sm text-white/75">
                Annual ₦12,000 backing option also available at checkout
              </p>
              <Link
                href="/register"
                className="mt-6 inline-flex w-full min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Become a member
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: REFERRAL EXPLANATION */}
      <section className="bg-white py-[72px] lg:py-[90px] text-[#111111] border-b border-[#e5e7eb]">
        <div className="container grid items-center gap-[44px] lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#F5A000]">Verified invitations</p>
            <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              Three invitations. Your membership unlocked.
            </h2>
            <p className="mt-4 text-base leading-[32px] text-[#525252]">
              Every referral progress count is calculated strictly on the server from verified
              transactions. Our system filters out invalid entries automatically:
            </p>
            <ul className="mt-5 space-y-2.5 text-sm leading-6 text-[#111111]">
              <li>• Link clicks alone do not count toward your three slots.</li>
              <li>• Unpaid registrations remain pending until their ₦1,000 payment verifies.</li>
              <li>• Duplicate accounts, self-referrals, and circular links are rejected.</li>
              <li>• Cancelled or refunded qualifying payments revoke referral credit.</li>
            </ul>
          </div>

          <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e7eb] pb-4">
              <span className="text-sm font-medium text-[#111111]">Referral tracker example</span>
              <button
                type="button"
                onClick={() => setShowVerifiedDemo((v) => !v)}
                className="inline-flex min-h-[36px] items-center justify-center rounded-[4px] border border-[#111111] px-3 text-xs font-normal text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                {showVerifiedDemo ? 'Show pending state' : 'Preview completed state'}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className={`flex items-center justify-between rounded-[8px] border px-4 py-3.5 ${
                    showVerifiedDemo
                      ? 'border-[#F5A000] bg-white'
                      : 'border-[#e5e7eb] bg-white'
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-[#111111]">Referral 0{slot}</p>
                    <p className="text-xs text-[#525252]">
                      {showVerifiedDemo
                        ? '₦1,000 qualifying payment verified'
                        : 'Awaiting friend registration and payment'}
                    </p>
                  </div>
                  <span
                    className={`rounded-[4px] px-2.5 py-1 text-xs font-medium ${
                      showVerifiedDemo
                        ? 'bg-[#F5A000] text-[#111111]'
                        : 'border border-[#e5e7eb] bg-[#FAFAFA] text-[#525252]'
                    }`}
                  >
                    {showVerifiedDemo ? 'Completed' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: COMMUNITY AND CAMPAIGN */}
      <section className="bg-white py-[72px] lg:py-[90px] text-[#111111]">
        <div className="container">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#F5A000]">Community &amp; field archive</p>
            <h2 className="mt-2.5 text-[31px] leading-[37px] tracking-[0.36px] font-medium text-[#111111]">
              The story is bigger than the screen.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-12">
            <figure className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white md:col-span-6">
              <img
                src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg"
                alt="Slum Art Foundation moving PET-bottle campaign vehicle"
                className="aspect-[16/10] w-full object-cover"
              />
              <figcaption className="p-4 text-sm text-[#525252]">
                The moving PET-bottle vehicle bringing art and classrooms across Nigeria.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white md:col-span-3">
              <img
                src="/slumart-ui/comic-cover.jpg"
                alt="The Bottle and The Book comic anthology"
                className="aspect-[4/5] md:h-[260px] w-full object-cover"
              />
              <figcaption className="p-4 text-sm text-[#525252]">
                The Bottle &amp; The Book visual anthology &amp; Guinness World Records story.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white md:col-span-3">
              <img
                src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM.jpeg"
                alt="Youth creative workshop in Lagos"
                className="aspect-[4/5] md:h-[260px] w-full object-cover"
              />
              <figcaption className="p-4 text-sm text-[#525252]">
                Young artists and facilitators inside Slum Art Foundation spaces.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* SECTION 9: FINAL CTA */}
      <section className="bg-[#F5A000] py-[72px] text-[#111111]">
        <div className="container flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="text-[38px] leading-[46px] font-bold text-[#111111]">
              Join the movement.
              <br />
              Unlock the stories.
            </h2>
            <p className="mt-4 text-base leading-7 text-[#111111]/85">
              Become a member, invite three paying participants, and gain access to our digital
              content platform and community tasks.
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex min-w-[140px] min-h-[44px] shrink-0 items-center justify-center rounded-[6px] bg-[#111111] px-7 text-sm font-medium text-white transition hover:bg-[#262626]"
          >
            Get started
          </Link>
        </div>
      </section>
    </>
  );
}
