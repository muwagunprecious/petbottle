export function SlumArtLogo({
  tone = 'light',
  compact = false,
}: {
  tone?: 'light' | 'dark';
  compact?: boolean;
}) {
  const mainColor = tone === 'light' ? '#FFFFFF' : '#111111';
  const subColor = tone === 'light' ? 'rgba(255,255,255,0.78)' : '#404040';

  return (
    <div className="inline-flex flex-col items-start leading-none select-none">
      {/* Dual golden-yellow sweeping waves positioned over "um a" just like the brand mark */}
      <svg
        viewBox="0 0 180 22"
        className={compact ? 'h-3 w-28 ml-7 -mb-0.5' : 'h-3.5 w-32 ml-8 -mb-0.5'}
        aria-hidden="true"
      >
        <path
          d="M28 5 C58 -1, 95 2, 125 11 C96 7, 58 6, 28 5 Z"
          fill="#F5A000"
        />
        <path
          d="M0 10 C34 22, 68 8, 96 18 C64 15, 30 22, 0 10 Z"
          fill="#F5A000"
        />
      </svg>

      <div
        className={`flex items-baseline tracking-[-0.03em] ${
          compact ? 'text-[20px]' : 'text-[24px]'
        }`}
        style={{ color: mainColor }}
      >
        <span className="font-bold">slum</span>
        <span className="ml-1 font-normal">art</span>
      </div>

      <span
        className={`mt-0.5 tracking-[0.2em] uppercase ${
          compact ? 'text-[7px]' : 'text-[8px]'
        }`}
        style={{ color: subColor }}
      >
        MENTORSHIP &amp; SUPPORT
      </span>
    </div>
  );
}
