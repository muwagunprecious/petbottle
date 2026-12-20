export function SlumArtLogo({
  dark = true,
  size = 'md',
}: {
  dark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const src = dark
    ? '/slumart-ui/slumart-logo-light-ink.png'
    : '/slumart-ui/slumart-logo-dark-ink.png';

  const sizeClass =
    size === 'lg'
      ? 'h-20 sm:h-24 w-auto'
      : size === 'sm'
      ? 'h-9 w-auto'
      : 'h-11 w-auto';

  return (
    <img
      src={src}
      alt="Slum Art Mentorship & Support"
      className={`${sizeClass} object-contain select-none`}
    />
  );
}
