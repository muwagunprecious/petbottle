import { NextResponse } from 'next/server';
import { z } from 'zod';
import { RateLimits } from '@bb/core/rate-limit';
import { clientIp, enforceRateLimit, hashIp } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const trackSchema = z.object({
  code: z.string().trim().min(4).max(20),
  sessionId: z.string().trim().min(4).max(120),
  source: z.string().trim().max(60).optional(),
});

export async function POST(request: Request) {
  const limited = await enforceRateLimit(request, RateLimits.publicApi);
  if (limited) return limited;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ valid: false });
  }

  const code = parsed.data.code.toUpperCase();
  const db = serviceClient();

  const { data: codeRow } = await db
    .from('referral_codes')
    .select('id, user_id, code')
    .eq('code', code)
    .maybeSingle();

  if (!codeRow) {
    return NextResponse.json({ valid: false });
  }

  // Deduplicate rapid repeat refreshes within 30 minutes for the same landing session + code.
  const recentWindow = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const { data: recentClick } = await db
    .from('referral_clicks')
    .select('id')
    .eq('referral_code_id', codeRow.id)
    .eq('landing_session_id', parsed.data.sessionId)
    .gte('clicked_at', recentWindow)
    .maybeSingle();

  if (!recentClick) {
    await db.from('referral_clicks').insert({
      referral_code_id: codeRow.id,
      landing_session_id: parsed.data.sessionId,
      ip_hash: hashIp(clientIp(request)),
      source: parsed.data.source || 'web',
    });
  }

  const { data: referrer } = await db
    .from('profiles')
    .select('full_name')
    .eq('id', codeRow.user_id)
    .maybeSingle();

  const firstName = (referrer?.full_name || 'A member').split(' ')[0];
  return NextResponse.json({ valid: true, code: codeRow.code, referrerFirstName: firstName });
}
