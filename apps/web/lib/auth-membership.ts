import crypto from 'node:crypto';
import type { User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { getAdminGrantMap } from './admin-grants';
import { checkRateLimit, type SimpleRateRule } from './fast-cache';
import { serviceClient } from './server-payments';
import { createSupabaseServerClient } from './supabase-server';

export type MembershipStatus =
  | 'REGISTERED'
  | 'PAYMENT_PENDING'
  | 'PAID_PENDING_REFERRALS'
  | 'REFERRALS_IN_PROGRESS'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface MemberAccessSummary {
  access_status: MembershipStatus;
  verified_initial_payment: boolean;
  verified_referral_count: number;
  activated_at: string | null;
  suspended_at: string | null;
  updated_at: string | null;
}

export interface AuthenticatedProfile {
  id: string;
  auth_user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  role: 'subscriber' | 'admin' | string;
  membership_status: MembershipStatus;
  member_access: MemberAccessSummary;
  referral_code: string | null;
  manual_access_granted?: boolean;
}

export function clientIp(request?: Request): string {
  if (!request) return 'unknown';
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
  return request.headers.get('x-real-ip') || 'unknown';
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || 'bb-slumart-salt';
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

export async function enforceRateLimit(
  request: Request,
  rule: SimpleRateRule,
  keySuffix?: string
): Promise<NextResponse | null> {
  const id = keySuffix ? `${clientIp(request)}:${keySuffix}` : clientIp(request);
  const res = await checkRateLimit(rule, id);
  if (!res.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down and try again shortly.', retryAfter: res.resetSec },
      {
        status: 429,
        headers: { 'Retry-After': String(res.resetSec) },
      }
    );
  }
  return null;
}

export async function writeAuditLog(
  actorId: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  try {
    const db = serviceClient();
    await db.from('audit_logs').insert({
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
    });
  } catch {
    // Audit write failures should not crash primary user requests if transient.
  }
}

export async function ensureProfileForAuthUser(authUser: User): Promise<{
  id: string;
  auth_user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  role: string;
  membership_status: MembershipStatus;
}> {
  const db = serviceClient();
  const email = (authUser.email || '').trim().toLowerCase();

  const { data: byAuth } = await db
    .from('profiles')
    .select('id, auth_user_id, full_name, email, phone, country, role, membership_status')
    .eq('auth_user_id', authUser.id)
    .maybeSingle();

  if (byAuth) {
    await db
      .from('member_access')
      .upsert(
        { user_id: byAuth.id, access_status: byAuth.membership_status || 'REGISTERED' },
        { onConflict: 'user_id', ignoreDuplicates: true }
      );
    return byAuth as never;
  }

  if (email) {
    const { data: byEmail } = await db
      .from('profiles')
      .select('id, auth_user_id, full_name, email, phone, country, role, membership_status')
      .eq('email', email)
      .maybeSingle();

    if (byEmail) {
      if (!byEmail.auth_user_id) {
        await db.from('profiles').update({ auth_user_id: authUser.id }).eq('id', byEmail.id);
        byEmail.auth_user_id = authUser.id;
      }
      await db
        .from('member_access')
        .upsert(
          { user_id: byEmail.id, access_status: byEmail.membership_status || 'REGISTERED' },
          { onConflict: 'user_id', ignoreDuplicates: true }
        );
      return byEmail as never;
    }
  }

  const meta = (authUser.user_metadata || {}) as Record<string, string | undefined>;
  const { data: created, error } = await db
    .from('profiles')
    .insert({
      auth_user_id: authUser.id,
      full_name: meta.full_name?.trim() || 'Campaign Member',
      email,
      phone: meta.phone?.trim() || null,
      country: meta.country?.trim() || 'Nigeria',
      role: 'subscriber',
      membership_status: 'REGISTERED',
    })
    .select('id, auth_user_id, full_name, email, phone, country, role, membership_status')
    .single();

  if (error || !created) {
    throw new Error(error?.message || 'Unable to provision member profile');
  }

  await db
    .from('member_access')
    .upsert({ user_id: created.id, access_status: 'REGISTERED' }, { onConflict: 'user_id', ignoreDuplicates: true });

  return created as never;
}

export async function getAuthenticatedProfile(request?: Request): Promise<AuthenticatedProfile | null> {
  let authUser: User | null = null;

  const authHeader = request?.headers.get('authorization');
  if (authHeader?.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const db = serviceClient();
      const { data, error } = await db.auth.getUser(token);
      if (!error && data.user) authUser = data.user;
    }
  }

  if (!authUser) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.getUser();
      if (!error && data.user) authUser = data.user;
    } catch {
      authUser = null;
    }
  }

  if (!authUser) return null;

  const profile = await ensureProfileForAuthUser(authUser);
  const db = serviceClient();

  const [{ data: accessRow }, { data: refRow }, grantMap] = await Promise.all([
    db
      .from('member_access')
      .select('access_status, verified_initial_payment, verified_referral_count, activated_at, suspended_at, updated_at')
      .eq('user_id', profile.id)
      .maybeSingle(),
    db.from('referral_codes').select('code').eq('user_id', profile.id).maybeSingle(),
    getAdminGrantMap(db),
  ]);

  const access: MemberAccessSummary = accessRow
    ? (accessRow as MemberAccessSummary)
    : {
        access_status: profile.membership_status,
        verified_initial_payment: false,
        verified_referral_count: 0,
        activated_at: null,
        suspended_at: null,
        updated_at: null,
      };

  return {
    ...profile,
    member_access: access,
    referral_code: refRow?.code || null,
    manual_access_granted: Boolean(grantMap[profile.id]),
  };
}

export function isMemberEntitled(profile: AuthenticatedProfile): boolean {
  if (profile.role === 'admin') return true;
  if (profile.membership_status === 'SUSPENDED' || profile.member_access.access_status === 'SUSPENDED') {
    return false;
  }
  if (profile.manual_access_granted) {
    return true;
  }
  return (
    profile.membership_status === 'ACTIVE' &&
    profile.member_access.access_status === 'ACTIVE' &&
    profile.member_access.verified_initial_payment === true &&
    profile.member_access.verified_referral_count >= 3
  );
}

export function resolvePostAuthRedirect(profile: AuthenticatedProfile): string {
  if (profile.role === 'admin') return '/admin';
  if (isMemberEntitled(profile)) return '/slumfilms';
  if (
    profile.membership_status === 'PAID_PENDING_REFERRALS' ||
    profile.membership_status === 'REFERRALS_IN_PROGRESS' ||
    profile.member_access.verified_initial_payment
  ) {
    return '/referral';
  }
  return '/checkout';
}

export type AuthGateResult =
  | { ok: true; profile: AuthenticatedProfile }
  | { ok: false; response: NextResponse; redirectTo: string; reason: string };

export async function requireAuthenticatedProfile(request?: Request): Promise<AuthGateResult> {
  const profile = await getAuthenticatedProfile(request);
  if (!profile) {
    return {
      ok: false,
      redirectTo: '/login',
      reason: 'UNAUTHENTICATED',
      response: NextResponse.json({ error: 'Authentication required', code: 'UNAUTHENTICATED', redirectTo: '/login' }, { status: 401 }),
    };
  }
  return { ok: true, profile };
}

export async function requireActiveMember(request?: Request): Promise<AuthGateResult> {
  const auth = await requireAuthenticatedProfile(request);
  if (!auth.ok) return auth;

  const { profile } = auth;
  if (profile.membership_status === 'SUSPENDED' || profile.membership_status === 'CANCELLED') {
    return {
      ok: false,
      redirectTo: '/referral',
      reason: profile.membership_status,
      response: NextResponse.json(
        {
          error: 'Your membership is currently suspended or cancelled. Please contact support.',
          code: profile.membership_status,
          redirectTo: '/referral',
        },
        { status: 403 }
      ),
    };
  }

  if (isMemberEntitled(profile)) {
    return { ok: true, profile };
  }

  if (!profile.member_access.verified_initial_payment) {
    return {
      ok: false,
      redirectTo: '/checkout',
      reason: 'PAYMENT_REQUIRED',
      response: NextResponse.json(
        {
          error: 'Initial membership payment (₦1,000) must be verified before accessing this resource.',
          code: 'PAYMENT_REQUIRED',
          redirectTo: '/checkout',
        },
        { status: 403 }
      ),
    };
  }

  return {
    ok: false,
    redirectTo: '/referral',
    reason: 'REFERRALS_REQUIRED',
    response: NextResponse.json(
      {
        error: `Invite and verify 3 paid referrals to unlock your dashboard (${profile.member_access.verified_referral_count}/3 verified).`,
        code: 'REFERRALS_REQUIRED',
        verifiedReferralCount: profile.member_access.verified_referral_count,
        redirectTo: '/referral',
      },
      { status: 403 }
    ),
  };
}

export async function requireAdminProfile(request?: Request): Promise<AuthGateResult> {
  const auth = await requireAuthenticatedProfile(request);
  if (!auth.ok) return auth;

  if (auth.profile.role !== 'admin') {
    return {
      ok: false,
      redirectTo: '/login',
      reason: 'FORBIDDEN',
      response: NextResponse.json({ error: 'Administrator access required', code: 'FORBIDDEN' }, { status: 403 }),
    };
  }
  return auth;
}
