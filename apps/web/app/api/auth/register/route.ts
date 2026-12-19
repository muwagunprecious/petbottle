import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  clientIp,
  enforceRateLimit,
  ensureProfileForAuthUser,
  hashIp,
  writeAuditLog,
} from '@/lib/auth-membership';
import { attachReferralAttribution } from '@/lib/referrals';
import { serviceClient } from '@/lib/server-payments';
import { createSupabaseServerClient } from '@/lib/supabase-server';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  country: z.string().trim().max(80).optional().or(z.literal('')),
  referralCode: z.string().trim().max(24).optional().or(z.literal('')),
});

export async function POST(request: Request) {
  const limited = await enforceRateLimit(request, { name: 'member-register', limit: 25, windowSec: 3600 });
  if (limited) return limited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON' }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const db = serviceClient();

  const { data: existingProfile } = await db.from('profiles').select('id').eq('email', email).maybeSingle();
  if (existingProfile) {
    return NextResponse.json(
      { error: 'An account with this email already exists. Please log in instead.' },
      { status: 409 }
    );
  }

  const { data: createdAuth, error: createErr } = await db.auth.admin.createUser({
    email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || undefined,
      country: parsed.data.country || 'Nigeria',
    },
  });

  if (createErr || !createdAuth?.user) {
    const status = createErr?.message?.toLowerCase().includes('already') ? 409 : 400;
    return NextResponse.json({ error: createErr?.message || 'Unable to create account' }, { status });
  }

  const profile = await ensureProfileForAuthUser(createdAuth.user);

  const referralResult = await attachReferralAttribution({
    referredProfileId: profile.id,
    referralCode: parsed.data.referralCode,
    ipHash: hashIp(clientIp(request)),
  });

  await writeAuditLog(profile.id, 'member.registered', 'profiles', profile.id, {
    referralCode: parsed.data.referralCode || null,
    referralAttached: referralResult.attached,
  });

  const supabase = await createSupabaseServerClient();
  const { data: sessionData, error: signInErr } = await supabase.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });

  if (signInErr) {
    return NextResponse.json(
      { error: 'Account created, please log in to continue.', redirectTo: '/login' },
      { status: 201 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      profile,
      referralAttached: referralResult.attached,
      accessToken: sessionData.session?.access_token ?? null,
      redirectTo: '/checkout',
    },
    { status: 201 }
  );
}
