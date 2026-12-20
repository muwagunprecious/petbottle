'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SpeakButton } from './SpeakButton';

interface JoinNoticeModalProps {
  open: boolean;
  onClose?: () => void;
  onConfirm?: () => void;
  targetHref?: string;
}

export function JoinNoticeModal({
  open,
  onClose,
  onConfirm,
  targetHref = '/register?confirmed=1',
}: JoinNoticeModalProps) {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);

  if (!open) return null;

  const speechText =
    'You will donate 1,000 naira per month, or 12,000 naira for 12 months, and invite 3 friends to join and donate to make building 36 PET bottle schools across Nigeria happen. As part of our appreciation for your donation and invitation, we will give you premium access to SlumFilms movies, where you can watch our content alongside tasks.';

  function handleOkay() {
    if (onConfirm) {
      onConfirm();
      return;
    }
    setNavigating(true);
    router.push(targetHref);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-notice-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[8px] border border-[#e5e7eb] bg-white text-[#111111]">
        <div className="relative h-40 w-full bg-[#111111]">
          <img
            src="/slumart-ui/pet-school-kids.jpg"
            alt="Slum Art Foundation children"
            className="h-full w-full object-cover object-top opacity-85"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between">
            <h2 id="join-notice-title" className="text-xl font-bold text-white">
              Help Build 36 Schools Across Nigeria
            </h2>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close popup"
                className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-black/70 text-sm text-white hover:bg-[#F5A000] hover:text-[#111111]"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5A000] text-lg font-bold text-[#111111]">
                ₦1k
              </div>
              <p className="mt-2.5 text-sm font-bold text-[#111111]">1. Donate</p>
              <p className="mt-0.5 text-xs text-[#525252]">₦1k/mo or ₦12k/12 mo</p>
            </div>

            <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-base font-bold text-[#F5A000]">
                1·2·3
              </div>
              <p className="mt-2.5 text-sm font-bold text-[#111111]">2. Invite 3</p>
              <p className="mt-0.5 text-xs text-[#525252]">Build a caring community</p>
            </div>
          </div>

          <p className="text-base leading-6 text-[#111111]">
            You will <strong>donate ₦1,000</strong> and invite <strong>3 friends</strong> to join
            and donate to make building <strong>36 PET-bottle schools across Nigeria</strong>{' '}
            happen. As part of our appreciation for your donation and invitation, we will give you{' '}
            <strong>premium access to SlumFilms movies</strong>, where you can watch our content.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <SpeakButton text={speechText} label="Listen aloud" />

            <div className="flex items-center gap-2.5 flex-1 justify-end">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[4px] border border-[#e5e7eb] px-4 text-sm text-[#525252] hover:border-[#111111] hover:text-[#111111]"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={handleOkay}
                disabled={navigating}
                className="inline-flex min-w-[160px] min-h-[46px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-bold text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
              >
                {navigating ? 'Opening...' : 'Okay, Donate & Join ✓'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
