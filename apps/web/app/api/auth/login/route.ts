import { NextResponse } from 'next/server';
import { z } from 'zod';
import { RateLimits } from '@bb/core/rate-limit';
import {
  enforceRateLimit,
  ensureProfileForAuthUser,
  getAuthenticatedProfile,
  resolvePostAuthRedirect,
  writeAuditLog,
} from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';
import { createSupabaseServerClient } from '@/lib/supabase-server';

const loginSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: Request) {
  const limited = await enforceRateLimit(request, RateLimits.login);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
  });

  if (error || !data.user) {
    const { data: existingProfile } = await serviceClient()
      .from('profiles')
      .select('id')
      .eq('email', parsed.data.email.toLowerCase())
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        { error: 'This email already exists. Please use the correct password or reset it.' },
        { status: 401 }
      );
    }

    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }

  await ensureProfileForAuthUser(data.user);
  const profile = await getAuthenticatedProfile(
    new Request(request.url, {
      headers: { authorization: `Bearer ${data.session?.access_token || ''}` },
    })
  );

  if (!profile) {
    return NextResponse.json({ error: 'Could not load member profile.' }, { status: 500 });
  }

  await writeAuditLog(profile.id, 'member.logged_in', 'profiles', profile.id, { role: profile.role });

  return NextResponse.json({
    ok: true,
    profile,
    accessToken: data.session?.access_token ?? null,
    redirectTo: resolvePostAuthRedirect(profile),
  });
}
