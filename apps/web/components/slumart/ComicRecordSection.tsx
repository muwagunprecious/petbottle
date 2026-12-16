'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { JoinMovementModal } from '@/components/JoinMovementModal';

const TIERS = [
  {
    usd: '$1',
    naira: 1500,
    title: 'Inscribed Patron',
    desc: 'Name in Guinness history & digital monograph',
  },
  {
    usd: '$5',
    naira: 7500,
    title: 'Student Sponsor',
    desc: 'Supplies 5 youth sketchbooks & pencils',
  },
  {
    usd: '$10',
    naira: 15000,
    title: 'Classroom Atelier',
    desc: 'Archival paints, brushes & mentor sessions',
  },
  {
    usd: '$25',
    naira: 37500,
    title: 'Collector Hardcover',
    desc: 'Physical hardcover shipped worldwide',
  },
] as const;

export function ComicRecordSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const selected = TIERS[selectedIdx] ?? TIERS[0];

  return (
    <section
      id="guinness-record"
      className="relative overflow-hidden bg-[#0C0E14] py-14 text-white sm:py-24"
      style={{
        backgroundImage:
          'radial-gradient(circle at 75% 45%, rgba(245,158,11,0.12), transparent 50%), radial-gradient(circle at 18% 20%, rgba(234,88,12,0.08), transparent 45%)',
      }}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-12 sm:px-8 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Left: Copy + Patron Tier Selector */}
        <div>
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-amber-300 sm:gap-2.5 sm:px-4 sm:text-[11px] sm:tracking-[0.14em]">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white text-[9px] font-black text-[#0C0E14]">
              GWR
            </span>
            <span className="leading-snug">OFFICIAL GUINNESS WORLD RECORDS™ ATTEMPT • NIGERIA • RC: 139169</span>
          </div>

          <h1 className="mt-4 text-[30px] font-extrabold leading-[1.08] tracking-tight text-white sm:mt-6 sm:text-5xl lg:text-[56px]">
            The World&apos;s Largest
            <br />
            <span className="text-[#F59E0B]">Collaborative Comic Book</span>
          </h1>

          <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-[#F59E0B] sm:text-sm">
            A STORY THAT BUILDS SCHOOLS AND CHANGES LIVES.
          </p>

          <p className="mt-4 max-w-2xl text-base font-semibold leading-7 text-white/90">
            Created by children from Slum Art PET Bottle Schools under the artistic direction of 4× Guinness World Records holder Adetunwase Adenle.
          </p>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">
            This 28-page graphic novel celebrates Nigerian children&apos;s dreams and creativity. Every $1 contribution supports our mission to build 36 PET Bottle Schools, providing education, creative materials, and daily meals for underserved children.
          </p>

          {/* Tier Card */}
          <div className="mt-7 rounded-2xl border border-white/10 bg-[#121520]/90 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
              <span className="text-[#F59E0B]">CHOOSE YOUR INSCRIBED PATRON TIER</span>
              <span className="text-emerald-400">100% Direct Non-Profit Allocation</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TIERS.map((tier, idx) => {
                const active = idx === selectedIdx;
                return (
                  <button
                    key={tier.usd}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`rounded-xl border p-3.5 text-center transition-all ${
                      active
                        ? 'border-[#F59E0B] bg-[#F59E0B]/12 shadow-[0_0_24px_rgba(245,158,11,0.18)]'
                        : 'border-white/10 bg-[#171B28] hover:border-white/25'
                    }`}
                  >
                    <p className="text-xl font-extrabold text-[#F59E0B]">{tier.usd}</p>
                    <p className="mt-1 text-xs font-bold text-white">{tier.title}</p>
                    <p className="mt-1.5 text-[11px] leading-4 text-white/55">{tier.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <JoinMovementModal
                  label={`Pledge ${selected.usd} & Inscribe Your Name`}
                  className="flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] px-6 text-sm font-extrabold text-[#111216] shadow-[0_8px_28px_rgba(245,158,11,0.35)] transition-transform hover:scale-[1.01]"
                />
              </div>
              <Link
                href="/donate"
                className="flex h-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                Volunteer With Us
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[11px] text-white/50">
              <span>Slum Art Foundation • RC: 139169</span>
              <span>100% Direct Allocation to Pet Bottle Schools</span>
              <span>Secure Paystack Global Checkout</span>
            </div>
          </div>
        </div>

        {/* Right: Comic Book Cover + Monograph Info Card */}
        <div className="mx-auto flex w-full max-w-sm flex-col items-center">
          <div className="relative w-full max-w-[300px] overflow-hidden rounded-2xl border border-amber-500/30 bg-[#141722] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            <div className="bg-gradient-to-r from-amber-600/90 to-amber-500/90 px-3 py-1.5 text-center text-[10px] font-extrabold uppercase tracking-widest text-[#111216]">
              GUINNESS WORLD RECORDS™ ATTEMPT
            </div>
            <div className="relative aspect-[3/4] w-full">
              <Image
                src="/slumart-ui/comic-cover.jpg"
                alt="The Pet Bottle School in Onigbongbo — 1st Edition Monograph"
                fill
                sizes="300px"
                className="object-cover"
                priority
              />
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/25 bg-[#0C0E14]/90 px-5 py-2 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-amber-500 hover:text-[#111216]"
              >
                Look Inside
              </button>
            </div>
          </div>

          <div className="mt-5 w-full rounded-2xl border border-white/10 bg-[#121520] p-5 text-left">
            <h2 className="text-base font-bold text-white">The Pet Bottle School in Onigbongbo</h2>
            <span className="mt-2 inline-block rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-0.5 text-[11px] font-semibold text-amber-300">
              1st Edition Monograph
            </span>
            <p className="mt-3 text-xs leading-5 text-white/60">
              28-page graphic novel created by children from Slum Art PET Bottle Schools under the artistic direction of 4× Guinness World Records holder Adetunwase Adenle.
            </p>
            <p className="mt-3 text-[11px] font-semibold text-white/80">Printed &amp; Shipped Worldwide</p>
          </div>
        </div>
      </div>

      {/* Look Inside Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setPreviewOpen(false); }}
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#121520] p-4 text-white sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400">1st Edition Monograph Preview</p>
                <h3 className="mt-1 text-xl font-extrabold">The Pet Bottle School in Onigbongbo</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-lg hover:bg-white/10"
              >
                ×
              </button>
            </div>
            <div className="relative mt-5 aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10">
              <Image src="/slumart-ui/comic-cover.jpg" alt="Comic monograph preview" fill className="object-contain bg-black" />
            </div>
            <p className="mt-4 text-sm text-white/70">
              Every contribution helps fund 36 sustainable PET-bottle schools across Nigeria and inscribes your support in this historic Guinness World Records comic book.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
