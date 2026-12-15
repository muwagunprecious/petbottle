export function SlumArtLogo({ dark = true, size = 'md' }: { dark?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const swooshW = size === 'lg' ? 180 : size === 'sm' ? 46 : 62;
  const swooshH = size === 'lg' ? 52 : size === 'sm' ? 14 : 18;
  const textCls =
    size === 'lg'
      ? 'text-6xl sm:text-7xl md:text-8xl tracking-tight leading-none'
      : size === 'sm'
        ? 'text-lg leading-none tracking-tight'
        : 'text-2xl leading-none tracking-tight';

  return (
    <span className="inline-flex flex-col items-center select-none">
      <svg width={swooshW} height={swooshH} viewBox="0 0 180 52" fill="none" aria-hidden="true" className="mb-0.5">
        <path
          d="M12 24C44 46 86 14 128 34C100 38 66 50 12 24Z"
          fill="url(#sa_g1)"
        />
        <path
          d="M58 14C96 -2 134 26 172 16C146 32 108 18 58 14Z"
          fill="url(#sa_g2)"
        />
        <defs>
          <linearGradient id="sa_g1" x1="12" y1="24" x2="128" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" />
            <stop offset="1" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id="sa_g2" x1="58" y1="14" x2="172" y2="20" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBBF24" />
            <stop offset="1" stopColor="#F97316" />
          </linearGradient>
        </defs>
      </svg>
      <span className={`${textCls} ${dark ? 'text-white' : 'text-[#111216]'}`}>
        <strong className="font-extrabold">slum</strong>
        <span className="font-light"> art</span>
      </span>
      {size !== 'lg' && (
        <span
          className={`mt-0.5 text-[7px] font-semibold uppercase tracking-[0.22em] ${
            dark ? 'text-white/55' : 'text-[#111216]/60'
          }`}
        >
          MENTORSHIP &amp; SUPPORT
        </span>
      )}
    </span>
  );
}
