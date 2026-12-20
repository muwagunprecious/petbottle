export function SlumArtLogo({
  tone = 'light',
  compact = false,
}: {
  tone?: 'light' | 'dark';
  compact?: boolean;
}) {
  const src =
    tone === 'light'
      ? '/slumart-ui/slumart-logo-light-ink.png'
      : '/slumart-ui/slumart-logo-dark-ink.png';

  return (
    <img
      src={src}
      alt="Slum Art Mentorship & Support"
      className={compact ? 'h-9 w-auto object-contain select-none' : 'h-11 w-auto object-contain select-none'}
    />
  );
}
