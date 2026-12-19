import { NextResponse } from 'next/server';
import { requireAuthenticatedProfile, resolvePostAuthRedirect } from '@/lib/auth-membership';

export async function GET(request: Request) {
  const auth = await requireAuthenticatedProfile(request);
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    ok: true,
    profile: auth.profile,
    redirectTo: resolvePostAuthRedirect(auth.profile),
  });
}
