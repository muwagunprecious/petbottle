import { z } from 'zod';
import {
  MAX_MONTHLY_NAIRA,
  MIN_MONTHLY_NAIRA,
  NIGERIAN_STATES,
  PROJECT_STATUSES,
  SUBSCRIPTION_STATUSES,
  PAYMENT_STATUSES,
} from './constants';

const trimmed = (max: number) => z.string().trim().max(max);

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email({ message: 'Enter a valid email address.' }));

/** E.164-ish phone validation: optional +, 7–15 digits, spaces/dashes allowed in input. */
export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-()]/g, ''))
  .pipe(z.string().regex(/^\+?[0-9]{7,15}$/, 'Enter a valid phone number, e.g. +2348012345678.'));

export const passwordSchema = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .max(128, 'Password is too long.')
  .regex(/[A-Za-z]/, 'Include at least one letter.')
  .regex(/[0-9]/, 'Include at least one number.');

export const fullNameSchema = trimmed(120).min(2, 'Enter your full name.').regex(/^[\p{L}\p{M}'.\- ]+$/u, 'Name contains invalid characters.');
export const countrySchema = trimmed(80).min(2, 'Select your country.');

/** Monthly contribution in whole Naira. */
export const monthlyNairaSchema = z.coerce
  .number({ message: 'Enter an amount.' })
  .int('Use a whole Naira amount.')
  .min(MIN_MONTHLY_NAIRA, `The minimum contribution is ₦${MIN_MONTHLY_NAIRA.toLocaleString('en-NG')} per month.`)
  .max(MAX_MONTHLY_NAIRA, 'This amount exceeds the maximum monthly contribution.');

export const registerSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  phone: phoneSchema,
  country: countrySchema,
  password: passwordSchema,
  acceptTerms: z.literal(true, { message: 'You must accept the subscription terms.' }),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.').max(128),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export const resetPasswordSchema = z.object({ password: passwordSchema });

/**
 * Subscription creation. `planId` selects a preset plan; for the Custom plan
 * the `customMonthlyNaira` field is required. `idempotencyKey` is generated
 * by the client once per checkout attempt so that retried requests (double
 * clicks, network retries) never create duplicate pending subscriptions.
 */
export const createSubscriptionSchema = z
  .object({
    planId: z.uuid(),
    customMonthlyNaira: monthlyNairaSchema.optional(),
    // Contact details confirmed at checkout (profile is updated server-side).
    fullName: fullNameSchema,
    phone: phoneSchema,
    country: countrySchema,
    acceptTerms: z.literal(true, { message: 'You must accept the subscription terms.' }),
    idempotencyKey: z.uuid(),
    /** Explicit opt-in to hold more than one active subscription. */
    allowAdditional: z.boolean().optional().default(false),
  })
  .strict();
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;

export const initializePaymentSchema = z.object({ subscriptionId: z.uuid() }).strict();
export const verifyPaymentSchema = z.object({ reference: z.string().trim().min(6).max(100).regex(/^[A-Za-z0-9_\-.=]+$/) }).strict();
export const cancelSubscriptionSchema = z.object({ reason: trimmed(500).optional() }).strict();

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const adminSubscriberQuerySchema = paginationSchema.extend({
  q: trimmed(120).optional(),
  status: z.enum(SUBSCRIPTION_STATUSES).optional(),
  eligible: z.enum(['true', 'false']).optional(),
  format: z.enum(['json', 'csv']).optional().default('json'),
});

export const adminPaymentQuerySchema = paginationSchema.extend({
  q: trimmed(120).optional(),
  status: z.enum(PAYMENT_STATUSES).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  format: z.enum(['json', 'csv']).optional().default('json'),
});

export const adminSubscriptionQuerySchema = paginationSchema.extend({
  status: z.enum(SUBSCRIPTION_STATUSES).optional(),
  q: trimmed(120).optional(),
});

const safeUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => /^https:\/\//i.test(v) || v.startsWith('/'), 'Must be an https URL or a site-relative path.');

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.');

export const campaignUpdateSchema = z.object({
  id: z.uuid().optional(),
  title: trimmed(200).min(3),
  slug: slugSchema,
  excerpt: trimmed(400).optional(),
  content: trimmed(50_000).min(10),
  featuredImage: safeUrl.optional().nullable(),
  published: z.boolean().default(false),
});

export const vehicleAppearanceSchema = z.object({
  id: z.uuid().optional(),
  locationName: trimmed(200).min(2),
  state: z.enum(NIGERIAN_STATES),
  description: trimmed(5_000).optional().default(''),
  appearanceDate: z.iso.datetime({ offset: true }).or(z.iso.date()),
  imageUrls: z.array(safeUrl).max(20).default([]),
  videoUrl: safeUrl.optional().nullable(),
  published: z.boolean().default(false),
});

export const schoolProjectSchema = z.object({
  id: z.uuid().optional(),
  projectName: trimmed(200).min(3),
  state: z.enum(NIGERIAN_STATES),
  community: trimmed(200).min(2),
  projectDescription: trimmed(10_000).optional().default(''),
  projectStatus: z.enum(PROJECT_STATUSES),
  verifiedProgress: z.coerce.number().min(0).max(100),
  bottlesUsed: z.coerce.number().int().min(0).max(100_000_000).optional().nullable(),
  imageUrls: z.array(safeUrl).max(20).default([]),
  published: z.boolean().default(false),
});

export const impactReportSchema = z.object({
  id: z.uuid().optional(),
  reportTitle: trimmed(200).min(3),
  reportingPeriod: trimmed(60).min(3),
  summary: trimmed(10_000).optional().default(''),
  amountAllocatedNaira: z.coerce.number().int().min(0).max(100_000_000_000),
  periodStart: z.iso.date(),
  periodEnd: z.iso.date(),
  reportDocumentUrl: safeUrl.optional().nullable(),
  published: z.boolean().default(true),
});

export const homepageContentSchema = z.object({
  heroEyebrow: trimmed(80),
  heroTitle: trimmed(160).min(3),
  heroSubtitle: trimmed(600),
  heroImage: safeUrl,
  announcement: trimmed(240).optional().default(''),
});
export type HomepageContent = z.infer<typeof homepageContentSchema>;

export const comicPublicationSchema = z.object({
  id: z.uuid().optional(),
  title: trimmed(200).min(2),
  description: trimmed(5_000).optional().default(''),
  publicationVersion: trimmed(40).min(1),
  coverImageUrl: safeUrl.optional().nullable(),
  pdfStoragePath: trimmed(500).optional().nullable(),
  isPublished: z.boolean().default(false),
});

export const uploadRequestSchema = z.object({
  kind: z.enum(['comic_pdf', 'comic_cover', 'campaign_image', 'impact_document']),
  fileName: trimmed(200).min(1),
  contentType: z.enum(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().positive(),
});

export const finalizeUploadSchema = z.object({
  kind: z.enum(['comic_pdf', 'comic_cover', 'campaign_image', 'impact_document']),
  path: trimmed(500).regex(/^[a-z0-9_\-/.]+$/i),
});
