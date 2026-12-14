import { KOBO_PER_NAIRA } from './constants';

export function nairaToKobo(naira: number): number {
  if (!Number.isFinite(naira)) throw new RangeError('Amount must be a finite number');
  // Round to avoid 0.1 + 0.2 style artefacts from user input.
  return Math.round(naira * KOBO_PER_NAIRA);
}

export function koboToNaira(kobo: number | bigint): number {
  return Number(kobo) / KOBO_PER_NAIRA;
}

const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

const nairaFormatterPrecise = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a kobo amount as Naira, e.g. 250000 -> "₦2,500". */
export function formatNaira(kobo: number | bigint | string, opts: { precise?: boolean } = {}): string {
  const value = koboToNaira(typeof kobo === 'string' ? Number(kobo) : kobo);
  const whole = Number.isInteger(value);
  return (opts.precise || !whole ? nairaFormatterPrecise : nairaFormatter).format(value);
}
