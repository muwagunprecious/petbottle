'use client';

interface MovementProgressBarProps {
  /** Stage across the full onboarding flow: story carousel -> register & donate -> 3 paid referrals */
  currentStage: 'story' | 'register' | 'referral';
  /** Overall percentage (0-100) reflecting progress from carousel down to referral */
  percent: number;
  /** Concise label describing current slide/step */
  stepLabel: string;
  /** Optional quick dots/tabs e.g. for jumping between story slides */
  slideJump?: {
    total: number;
    current: number;
    onSelect: (index: number) => void;
  };
  compact?: boolean;
}

const STAGES: Array<{ id: 'story' | 'register' | 'referral'; num: number; label: string }> = [
  { id: 'story', num: 1, label: 'Story Carousel' },
  { id: 'register', num: 2, label: 'Register & Donate' },
  { id: 'referral', num: 3, label: 'Refer 3 & Unlock' },
];

export function MovementProgressBar({
  currentStage,
  percent,
  stepLabel,
  slideJump,
  compact = false,
}: MovementProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const currentOrder = STAGES.find((s) => s.id === currentStage)?.num ?? 1;

  return (
    <div
      className={`w-full max-w-5xl mx-auto rounded-xl border border-[#E2E8F0] bg-white shadow-sm ${
        compact ? 'px-3.5 py-2 sm:px-4 sm:py-2.5' : 'px-4 py-3 sm:px-5 sm:py-3.5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-semibold">
          {STAGES.map((stage, idx) => {
            const done = stage.num < currentOrder || (currentStage === 'referral' && clamped >= 100);
            const active = stage.num === currentOrder && !(currentStage === 'referral' && clamped >= 100);
            return (
              <div key={stage.id} className="flex items-center gap-1.5">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                    done
                      ? 'bg-[#111111] text-[#F5A000]'
                      : active
                      ? 'bg-[#F5A000] text-[#111111]'
                      : 'bg-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  {done ? '✓' : stage.num}
                </span>
                <span
                  className={
                    active
                      ? 'font-bold text-[#111111]'
                      : done
                      ? 'text-[#111111]'
                      : 'text-[#64748B]'
                  }
                >
                  {stage.label}
                </span>
                {idx < STAGES.length - 1 && (
                  <span className="ml-0.5 text-[#CBD5E1]" aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          {slideJump && (
            <div className="hidden sm:flex items-center gap-1" aria-label="Carousel slide quick jump">
              {Array.from({ length: slideJump.total }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => slideJump.onSelect(n)}
                  aria-label={`Slide ${n}`}
                  className={`h-2 rounded-full transition-all ${
                    slideJump.current === n
                      ? 'w-5 bg-[#F5A000]'
                      : n < slideJump.current
                      ? 'w-2 bg-[#111111]'
                      : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                  }`}
                />
              ))}
            </div>
          )}
          <span className="text-[11px] sm:text-xs font-bold text-[#111111]">{stepLabel}</span>
          <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-extrabold text-[#F5A000]">
            {clamped}%
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Progress toward referral unlock"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
      >
        <div
          className="h-full rounded-full bg-[#F5A000] transition-all duration-300 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
