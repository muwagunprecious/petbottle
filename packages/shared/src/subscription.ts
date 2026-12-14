import {
  MAX_MONTHLY_KOBO,
  MIN_MONTHLY_KOBO,
  REQUIRED_PAYMENTS,
  SUBSCRIPTION_DURATION_MONTHS,
  type PaymentStatus,
  type SubscriptionStatus,
} from './constants';

export interface CommitmentSummary {
  monthlyAmount: number; // kobo
  totalCommitment: number; // kobo
  firstPaymentAmount: number; // kobo
  durationMonths: number;
  billingFrequency: 'monthly';
  requiredPayments: number;
}

export class ContributionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContributionError';
  }
}

/** Validates a monthly contribution expressed in kobo. Whole-naira amounts only. */
export function assertValidMonthlyAmount(kobo: number): void {
  if (!Number.isSafeInteger(kobo)) throw new ContributionError('Contribution must be a whole number.');
  if (kobo % 100 !== 0) throw new ContributionError('Contribution must be a whole Naira amount.');
  if (kobo < MIN_MONTHLY_KOBO) throw new ContributionError('The minimum contribution is ₦1,000 per month.');
  if (kobo > MAX_MONTHLY_KOBO) throw new ContributionError('Contribution exceeds the maximum monthly amount.');
}

export function computeCommitment(monthlyKobo: number): CommitmentSummary {
  assertValidMonthlyAmount(monthlyKobo);
  return {
    monthlyAmount: monthlyKobo,
    totalCommitment: monthlyKobo * SUBSCRIPTION_DURATION_MONTHS,
    firstPaymentAmount: monthlyKobo,
    durationMonths: SUBSCRIPTION_DURATION_MONTHS,
    billingFrequency: 'monthly',
    requiredPayments: REQUIRED_PAYMENTS,
  };
}

/**
 * Adds calendar months to a date, clamping to the last day of the target month
 * (e.g. 31 Jan + 1 month = 28/29 Feb), preserving the UTC time of day.
 */
export function addMonthsClamped(date: Date, months: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  const targetMonthIndex = m + months;
  const targetYear = y + Math.floor(targetMonthIndex / 12);
  const targetMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return new Date(
    Date.UTC(
      targetYear,
      targetMonth,
      Math.min(d, lastDay),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds(),
    ),
  );
}

/**
 * The due date of billing cycle `cycle` (1-based) for a subscription anchored
 * at `startDate`. Cycle 1 is paid at checkout; cycle 2 is due one month later.
 */
export function cycleDueDate(startDate: Date, cycle: number): Date {
  if (!Number.isInteger(cycle) || cycle < 1) throw new RangeError('cycle must be a positive integer');
  return addMonthsClamped(startDate, cycle - 1);
}

/**
 * Returns the next payment date given the number of verified successful
 * payments, or null if the subscription has been fully paid.
 */
export function nextPaymentDate(startDate: Date, successfulPayments: number): Date | null {
  if (successfulPayments >= REQUIRED_PAYMENTS) return null;
  return cycleDueDate(startDate, successfulPayments + 1);
}

export function remainingMonths(successfulPayments: number): number {
  return Math.max(0, REQUIRED_PAYMENTS - successfulPayments);
}

/**
 * Comic eligibility must be computed from verified payment records — callers
 * pass the count of rows in `payments` with status = 'successful', never a
 * client-editable counter.
 */
export function isComicEligible(verifiedSuccessfulPayments: number): boolean {
  return verifiedSuccessfulPayments >= REQUIRED_PAYMENTS;
}

export function progressPercent(successfulPayments: number): number {
  return Math.min(100, Math.round((successfulPayments / REQUIRED_PAYMENTS) * 100));
}

/* -------------------------------------------------------------------------- */
/* State machines                                                              */
/* -------------------------------------------------------------------------- */

const SUBSCRIPTION_TRANSITIONS: Record<SubscriptionStatus, readonly SubscriptionStatus[]> = {
  pending: ['active', 'failed', 'cancelled'],
  active: ['past_due', 'paused', 'cancelled', 'completed'],
  past_due: ['active', 'cancelled', 'completed'],
  paused: ['active', 'cancelled'],
  cancelled: [],
  completed: [],
  // A failed initial checkout can be retried and become active.
  failed: ['active', 'cancelled'],
};

export function canTransitionSubscription(from: SubscriptionStatus, to: SubscriptionStatus): boolean {
  if (from === to) return true;
  return SUBSCRIPTION_TRANSITIONS[from].includes(to);
}

const PAYMENT_TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  // A payment we marked failed can later be confirmed successful by the provider
  // ("never assume a failed webhook means a failed payment").
  pending: ['successful', 'failed'],
  failed: ['successful'],
  successful: ['refunded'],
  refunded: [],
};

export function canTransitionPayment(from: PaymentStatus, to: PaymentStatus): boolean {
  if (from === to) return true;
  return PAYMENT_TRANSITIONS[from].includes(to);
}

/** Statuses in which the subscription is still expected to be charged. */
export function isBillable(status: SubscriptionStatus): boolean {
  return status === 'active' || status === 'past_due';
}

/** Statuses that allow the subscriber to cancel. */
export function isCancellable(status: SubscriptionStatus): boolean {
  return status === 'pending' || status === 'active' || status === 'past_due' || status === 'paused' || status === 'failed';
}
