import type { DeliveryStatus, PaymentStatus, PaymentType, ProjectStatus, Role, SubscriptionStatus } from './constants';

/** Consistent API envelope. */
export type ApiSuccess<T> = { ok: true; data: T; meta?: PageMeta };
export type ApiFailure = {
  ok: false;
  error: { code: string; message: string; details?: unknown; requestId?: string };
};
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PlanDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  monthlyAmount: number | null; // kobo; null for the custom plan
  currency: string;
  durationMonths: number;
  isCustom: boolean;
  sortOrder: number;
}

export interface ProfileDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  country: string | null;
  role: Role;
  createdAt: string;
}

export interface SubscriptionDTO {
  id: string;
  planId: string;
  planName: string;
  monthlyAmount: number;
  currency: string;
  status: SubscriptionStatus;
  startDate: string | null;
  nextPaymentDate: string | null;
  verifiedSuccessfulPayments: number;
  requiredPayments: number;
  totalPaid: number; // kobo, from verified successful payments
  totalCommitment: number;
  remainingMonths: number;
  comicEligible: boolean;
  cardLast4: string | null;
  cardExpiry: string | null;
  cancelledAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface PaymentDTO {
  id: string;
  subscriptionId: string;
  reference: string;
  provider: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentType: PaymentType;
  billingCycle: number;
  paymentDate: string | null;
  verifiedAt: string | null;
  failureReason: string | null;
  createdAt: string;
}

export interface DeliveryDTO {
  id: string;
  subscriptionId: string;
  publicationTitle: string;
  status: DeliveryStatus;
  deliveredAt: string | null;
  downloadedAt: string | null;
  expiresAt: string | null;
}

export interface CampaignUpdateDTO {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  publishedAt: string | null;
}

export interface VehicleAppearanceDTO {
  id: string;
  locationName: string;
  state: string;
  description: string;
  appearanceDate: string;
  imageUrls: string[];
  videoUrl: string | null;
}

export interface SchoolProjectDTO {
  id: string;
  projectName: string;
  state: string;
  community: string;
  projectDescription: string;
  projectStatus: ProjectStatus;
  verifiedProgress: number;
  bottlesUsed: number | null;
  imageUrls: string[];
  updatedAt: string;
}

export interface ImpactReportDTO {
  id: string;
  reportTitle: string;
  reportingPeriod: string;
  summary: string;
  actualAmountReceived: number;
  amountAllocated: number;
  reportDocumentUrl: string | null;
  createdAt: string;
}

export interface CampaignStatsDTO {
  /** Sum of verified successful payments minus refunds, kobo. */
  totalReceived: number;
  activeSubscribers: number;
  completedSubscriptions: number;
  statesWithProjects: number;
  schoolsCompleted: number;
  vehicleAppearances: number;
  generatedAt: string;
}

export interface InitializePaymentResult {
  reference: string;
  authorizationUrl: string;
  accessCode: string | null;
}
