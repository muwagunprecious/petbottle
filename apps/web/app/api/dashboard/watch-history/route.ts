import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireActiveMember } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const progressSchema = z.object({
  contentId: z.string().uuid(),
  progressSeconds: z.number().int().min(0).max(86400),
  completed: z.boolean().optional(),
});

export async function POST(request: Request) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
  }

  const db = serviceClient();
  const { error } = await db.from('watch_history').upsert(
    {
      user_id: auth.profile.id,
      content_id: parsed.data.contentId,
      progress_seconds: parsed.data.progressSeconds,
      completed: Boolean(parsed.data.completed),
      last_watched_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,content_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
