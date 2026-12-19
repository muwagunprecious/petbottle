import { NextResponse } from 'next/server';
import { invalidatePublicCache } from '@/lib/fast-cache';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();
  const { data } = await db.from('site_content').select('key, value, updated_at');
  const map: Record<string, unknown> = {};
  for (const row of data ?? []) {
    map[row.key] = row.value;
  }
  return NextResponse.json({ ok: true, content: map });
}

export async function PUT(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body || typeof body.key !== 'string' || typeof body.value !== 'object') {
    return NextResponse.json({ error: 'key (string) and value (object) required' }, { status: 400 });
  }

  const db = serviceClient();
  const { error } = await db.from('site_content').upsert(
    {
      key: body.key.slice(0, 80),
      value: body.value,
      updated_by: auth.profile.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await Promise.all([
    invalidatePublicCache('public-site-content'),
    writeAuditLog(auth.profile.id, 'admin.campaign_content_updated', 'site_content', null, {
      key: body.key,
    }),
  ]);

  return NextResponse.json({ ok: true });
}
