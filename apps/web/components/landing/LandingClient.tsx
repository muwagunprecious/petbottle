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
      'Flagship African creative feature uploaded and managed directly from the Administrator Dashboard.',
    image: '/slumart-ui/pet-school-unveiling-1600.jpg',
  },
  {
    slot: 'Documentary Series Slot',
    category: 'Documentaries',
    description:
      'Field documentary episodes capturing the Slum Art PET-bottle school builds across Nigeria.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg',
  },
  {
    slot: 'Creative Culture Slot',
    category: 'Behind the Scenes',
    description:
      'Exclusive studio dispatches, comic-book craft sessions, and campaign tour footage.',
    image: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
  },
  {
    slot: 'Education & Workshops Slot',
    category: 'Creative Education',
    description:
      'Visual storytelling lessons and community workshops curated by Adetunwase Adenle.',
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
      {/* SECTION 3: WHAT IS THE MOVEMENT */}
      <section id="story" className="bg-[#F7F7F2] py-20 md:py-28 text-[#171B1B]">
        <div className="container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#103F42]/15 bg-[#103F42] shadow-xl">
              <img
                src="/slumart-ui/pet-school-main.jpg"
                alt="Slum Art Foundation PET-bottle school construction"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between bg-[#103F42] px-6 py-4 text-xs text-white">
                <span className="font-mono uppercase tracking-wider text-[#39E3C5]">
                  Adetunwase Adenle · Slum Art Foundation
                </span>
                <span className="font-mono text-white/70">Lagos &amp; 36 States</span>
              </div>
            </div>
          </div>

          <div id="mission" className="lg:col-span-6">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#103F42]">
              THE MOVEMENT
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold leading-tight text-[#092C2F]">
              JOIN SOMETHING BIGGER THAN YOURSELF.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#5D6B6C]">
              Every membership powers original African storytelling, documentary filmmaking, and
              grassroots education across Nigeria — uniting art, recycled PET-bottle architecture,
              and a vibrant member streaming platform.
            </p>

            <div className="mt-8 space-y-4 border-t border-[#103F42]/15 pt-6">
              {[
                {
                  num: '01',
                  title: 'Exclusive Digital Cinema & Stories',
                  text: 'Stream curated African films, field documentaries, and behind-the-scenes releases after activation.',
                },
                {
                  num: '02',
                  title: 'Creative Community Participation',
                  text: 'Connect with a movement building PET-bottle learning spaces alongside visual storytellers.',
                },
                {
                  num: '03',
                  title: 'Campaign Tasks & Creative Missions',
                  text: 'Receive curated assignments through your single Task Centre and collaborate with campaign leads.',
                },
              ].map((b) => (
                <div key={b.num} className="flex gap-4">
                  <span className="font-mono text-sm font-bold text-[#09C9AC] pt-0.5">{b.num}</span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#092C2F]">{b.title}</h3>
                    <p className="mt-0.5 text-sm text-[#5D6B6C]">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CONTENT PREVIEW */}
      <section id="content" className="bg-[#092C2F] py-20 md:py-28 text-white">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#39E3C5]">
                MEMBER STREAMING CATALOG
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold text-white">
                YOUR NEXT FAVOURITE STORY STARTS HERE.
              </h2>
            </div>
            <Link
              href="/register"
              className="rounded-xl bg-[#09C9AC] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#092C2F] transition hover:bg-[#39E3C5]"
            >
              Join to Unlock Access
            </Link>
          </div>

          {contentPreview.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {contentPreview.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#103F42] transition hover:border-[#09C9AC]"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#092C2F]">
                    <img
                      src={item.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#092C2F] via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-[#092C2F]/85 px-3 py-1 font-mono text-[10px] uppercase text-[#39E3C5]">
                      {item.categoryName}
                    </span>
                    <span className="absolute right-3 bottom-3 rounded-full bg-[#09C9AC] px-3 py-1 text-[11px] font-bold text-[#092C2F]">
                      Members Only
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase text-[#39E3C5]">
                      <span>{item.content_type.replace(/_/g, ' ')}</span>
                      <span>
                        {item.duration_seconds > 0
                          ? `${Math.round(item.duration_seconds / 60)} min`
                          : 'Feature'}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm text-white/75 line-clamp-2">{item.description}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ADMIN_PREVIEW_SLOTS.map((slot) => (
                <div
                  key={slot.slot}
                  className="overflow-hidden rounded-2xl border border-white/15 bg-[#103F42]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#092C2F]">
                    <img
                      src={slot.image}
                      alt={slot.category}
                      className="h-full w-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#092C2F] via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-[#39E3C5]/40 bg-[#092C2F]/85 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#39E3C5]">
                      Admin Placeholder
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#39E3C5]">
                      {slot.category}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white">{slot.slot}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-white/75">{slot.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: HOW MEMBERSHIP WORKS */}
      <section id="how-it-works" className="bg-[#FFFFFF] py-20 md:py-28 text-[#171B1B]">
        <div className="container">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#103F42]">
              TRANSPARENT ACTIVATION PROCESS
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold text-[#092C2F]">
              FOUR STEPS TO YOUR MEMBERSHIP.
            </h2>
            <p className="mt-3 text-base text-[#5D6B6C]">
              Every condition is clearly stated upfront before you pay. Dashboard streaming opens
              automatically once both your payment and three paid referrals are verified.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              {
                step: 'STEP 01',
                title: 'JOIN',
                desc: 'Create your member account and complete your initial ₦1,000 membership payment.',
              },
              {
                step: 'STEP 02',
                title: 'INVITE',
                desc: 'Receive your unique, permanent referral link immediately after server payment verification.',
              },
              {
                step: 'STEP 03',
                title: 'COMPLETE',
                desc: 'Three people must register through your link and complete their qualifying ₦1,000 payment.',
              },
              {
                step: 'STEP 04',
                title: 'UNLOCK',
                desc: 'Once verified, your membership transitions to ACTIVE and unlocks the streaming dashboard & task centre.',
              },
            ].map((item, idx) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-[#103F42]/15 bg-[#F7F7F2] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase text-[#09C9AC]">
                    {item.step}
                  </span>
                  {idx === 3 && (
                    <span className="rounded-full bg-[#103F42] px-2.5 py-0.5 font-mono text-[10px] uppercase text-white">
                      ACTIVE
                    </span>
                  )}
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-[#092C2F]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5D6B6C]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: THE MEMBERSHIP CTA */}
      <section className="bg-[#103F42] py-20 text-white">
        <div className="container">
          <div className="grid items-center gap-10 rounded-3xl border border-white/15 bg-[#092C2F] p-8 md:p-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#39E3C5]">
                MEMBERSHIP ENTRY
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold text-white">
                READY TO ENTER THE MOVEMENT?
              </h2>
              <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-white/80">
                Your ₦1,000 initial payment activates your unique referral profile and funds
                Slum Art Foundation storytelling initiatives. Invite three paying members to unlock
                the streaming cinema and task centre.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs font-mono uppercase text-white/75">
                <span className="rounded-full border border-white/15 px-3 py-1.5">
                  Server-verified Paystack checkout
                </span>
                <span className="rounded-full border border-white/15 px-3 py-1.5">
                  3 Paid Referrals Unlock Dashboard
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#09C9AC]/40 bg-[#103F42] p-8 text-center lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">
                Initial Membership Fee
              </p>
              <p className="mt-2 font-display text-5xl font-bold text-white">₦1,000</p>
              <p className="mt-2 text-xs text-white/70">
                Or choose annual community backing (₦12,000/yr) at checkout
              </p>
              <Link
                href="/register"
                className="mt-6 block w-full rounded-xl bg-[#09C9AC] px-6 py-4 text-sm font-bold uppercase tracking-wider text-[#092C2F] transition hover:bg-[#39E3C5]"
              >
                BECOME A MEMBER
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: REFERRAL EXPLANATION */}
      <section className="bg-[#F7F7F2] py-20 md:py-28 text-[#171B1B]">
        <div className="container grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#103F42]">
              VERIFIED INVITATION SYSTEM
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold leading-tight text-[#092C2F]">
              THREE INVITATIONS. YOUR MEMBERSHIP UNLOCKED.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5D6B6C]">
              Every referral progress counter is computed directly on PostgreSQL from verified
              transactions. We protect community fairness with strict anti-fraud checks:
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#171B1B]/85">
              <li>• Link clicks alone do NOT count toward your three slots.</li>
              <li>• Unpaid registrations remain pending until their ₦1,000 payment verifies.</li>
              <li>• Duplicate accounts, self-referrals, and circular links are rejected.</li>
              <li>• Refunded or disputed payments revoke referral credit automatically.</li>
            </ul>
          </div>

          <div className="rounded-3xl bg-[#092C2F] p-7 text-white lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <span className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">
                Referral Tracker Preview
              </span>
              <button
                type="button"
                onClick={() => setShowVerifiedDemo((v) => !v)}
                className="rounded-lg border border-white/20 px-3 py-1.5 font-mono text-[11px] text-white hover:border-[#09C9AC] hover:text-[#39E3C5]"
              >
                {showVerifiedDemo ? 'Show Pending State' : 'Preview Completed State'}
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className={`flex items-center justify-between rounded-xl border px-5 py-4 transition ${
                    showVerifiedDemo
                      ? 'border-[#09C9AC] bg-[#09C9AC]/15'
                      : 'border-white/10 bg-[#103F42]'
                  }`}
                >
                  <div>
                    <p className="font-mono text-xs font-bold uppercase text-white">
                      REFERRAL 0{slot}
                    </p>
                    <p className="text-xs text-white/70">
                      {showVerifiedDemo
                        ? '₦1,000 payment verified via Paystack'
                        : 'Awaiting registered member payment'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                      showVerifiedDemo
                        ? 'bg-[#09C9AC] text-[#092C2F]'
                        : 'bg-white/10 text-white/75'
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
      <section className="bg-[#FFFFFF] py-20 md:py-28 text-[#171B1B]">
        <div className="container">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#103F42]">
              COMMUNITY ARCHIVE
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-bold text-[#092C2F]">
              THE STORY IS BIGGER THAN THE SCREEN.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-12">
            <figure className="overflow-hidden rounded-2xl border border-[#103F42]/10 bg-[#F7F7F2] md:col-span-6">
              <img
                src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg"
                alt="Slum Art Foundation moving PET-bottle campaign vehicle"
                className="aspect-[16/10] w-full object-cover"
              />
              <figcaption className="p-4 font-mono text-xs text-[#103F42]">
                The moving PET-bottle campaign bringing stories and materials across Nigeria.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-2xl border border-[#103F42]/10 bg-[#F7F7F2] md:col-span-3">
              <img
                src="/slumart-ui/comic-cover.jpg"
                alt="The Bottle and The Book comic anthology"
                className="aspect-[4/5] md:h-[260px] w-full object-cover"
              />
              <figcaption className="p-4 font-mono text-xs text-[#103F42]">
                The Bottle &amp; The Book visual anthology &amp; Guinness World Records movement.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-2xl border border-[#103F42]/10 bg-[#F7F7F2] md:col-span-3">
              <img
                src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM.jpeg"
                alt="Creative community workshop in Lagos"
                className="aspect-[4/5] md:h-[260px] w-full object-cover"
              />
              <figcaption className="p-4 font-mono text-xs text-[#103F42]">
                Youth artists and mentors inside Slum Art Foundation classrooms.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* SECTION 9: FINAL CTA */}
      <section className="bg-[#09C9AC] py-20 text-[#092C2F]">
        <div className="container flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
              JOIN THE MOVEMENT.
              <br />
              UNLOCK THE STORIES.
            </h2>
            <p className="mt-4 text-base font-medium text-[#092C2F]/85">
              Become a member, invite three paying participants, and gain access to the content
              platform.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 rounded-xl bg-[#092C2F] px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[#103F42]"
          >
            GET STARTED
          </Link>
        </div>
      </section>
    </>
  );
}
