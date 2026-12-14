/**
 * Business constants. All monetary values are stored and computed in the
 * currency's minor unit (kobo for NGN) as integers to avoid floating-point
 * rounding errors. ₦1,000 === 100_000 kobo.
 */
export const CURRENCY = 'NGN' as const;
export const KOBO_PER_NAIRA = 100;

/** Minimum monthly contribution: ₦1,000 */
export const MIN_MONTHLY_NAIRA = 1_000;
export const MIN_MONTHLY_KOBO = MIN_MONTHLY_NAIRA * KOBO_PER_NAIRA;

/** Upper safety bound on a custom monthly contribution: ₦5,000,000 */
export const MAX_MONTHLY_NAIRA = 5_000_000;
export const MAX_MONTHLY_KOBO = MAX_MONTHLY_NAIRA * KOBO_PER_NAIRA;

/** Every subscription runs for exactly 12 monthly payments. */
export const SUBSCRIPTION_DURATION_MONTHS = 12;
export const REQUIRED_PAYMENTS = 12;

/** Recurring-charge retry policy for failed monthly charges. */
export const MAX_CHARGE_ATTEMPTS_PER_CYCLE = 3;
export const CHARGE_RETRY_INTERVAL_HOURS = 72;
/** After this many days past due without payment the subscription is cancelled. */
export const PAST_DUE_GRACE_DAYS = 30;

/** Comic download link lifetime. */
export const DOWNLOAD_TOKEN_TTL_HOURS = 72;
export const MAX_DOWNLOADS_PER_TOKEN = 5;

export const SUBSCRIPTION_STATUSES = [
  'pending',
  'active',
  'past_due',
  'paused',
  'cancelled',
  'completed',
  'failed',
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const PAYMENT_STATUSES = ['pending', 'successful', 'failed', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_TYPES = ['initial', 'recurring', 'retry', 'manual_retry'] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];

export const PAYMENT_PROVIDERS = ['paystack', 'flutterwave'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PROJECT_STATUSES = ['planned', 'fundraising', 'in_progress', 'completed'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const DELIVERY_STATUSES = ['pending', 'queued', 'sent', 'failed', 'downloaded'] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

/**
 * Roles:
 *  - subscriber:    ordinary user.
 *  - admin:         campaign/content management, read-only financial views.
 *  - finance_admin: admin + financial reports, refunds.
 *  - super_admin:   finance_admin + role management.
 * No role may edit confirmed payment amounts (enforced by DB triggers).
 */
export const ROLES = ['subscriber', 'admin', 'finance_admin', 'super_admin'] as const;
export type Role = (typeof ROLES)[number];

export const ADMIN_ROLES: readonly Role[] = ['admin', 'finance_admin', 'super_admin'];
export const FINANCE_ROLES: readonly Role[] = ['finance_admin', 'super_admin'];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo',
  'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa',
  'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba',
  'Yobe', 'Zamfara',
] as const;
