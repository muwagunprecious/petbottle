import { NextResponse } from 'next/server';
import { requireActiveMember } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const PUBLIC_MEDIA_COLS =
  'id, title, slug, description, category_id, content_type, tags, thumbnail_url, poster_url, streaming_provider, duration_seconds, content_rating, featured, release_date, created_at';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const { slug } = await context.params;
  const db = serviceClient();

  const { data: item } = await db
    .from('media_content')
    .select(PUBLIC_MEDIA_COLS)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (!item) {
    return NextResponse.json({ error: 'Content not found' }, { status: 404 });
  }

  const [{ data: category }, { data: progress }, { data: related }] = await Promise.all([
    item.category_id
      ? db.from('content_categories').select('id, name, slug').eq('id', item.category_id).maybeSingle()
      : Promise.resolve({ data: null }),
    db
      .from('watch_history')
      .select('progress_seconds, completed, last_watched_at')
      .eq('user_id', auth.profile.id)
      .eq('content_id', item.id)
      .maybeSingle(),
    db
      .from('media_content')
      .select(PUBLIC_MEDIA_COLS)
      .eq('published', true)
      .neq('id', item.id)
      .limit(8),
  ]);

  return NextResponse.json({
    ok: true,
    item: { ...item, category: category || null },
    watchProgress: progress || { progress_seconds: 0, completed: false, last_watched_at: null },
    related: related ?? [],
  });
}
