import { notFound, redirect } from 'next/navigation';
import { requireActiveMember } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';
import { ContentPlayerClient } from './ContentPlayerClient';
import type { MediaItem } from '../../DashboardClient';

export const dynamic = 'force-dynamic';

export default async function ContentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const auth = await requireActiveMember();
  if (!auth.ok) redirect(auth.redirectTo);

  const { slug } = await params;
  const db = serviceClient();

  const cols =
    'id, title, slug, description, category_id, content_type, tags, thumbnail_url, poster_url, streaming_provider, duration_seconds, content_rating, featured, release_date';

  const { data: item } = await db
    .from('media_content')
    .select(cols)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (!item) notFound();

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
    db.from('media_content').select(cols).eq('published', true).neq('id', item.id).limit(5),
  ]);

  const formattedItem: MediaItem = {
    ...item,
    tags: item.tags || [],
    category: category || null,
    watchProgress: progress
      ? {
          progressSeconds: progress.progress_seconds,
          completed: progress.completed,
          lastWatchedAt: progress.last_watched_at,
        }
      : null,
  };

  const formattedRelated: MediaItem[] = (related ?? []).map((r) => ({
    ...r,
    tags: r.tags || [],
    category: null,
    watchProgress: null,
  }));

  return (
    <ContentPlayerClient
      profile={{
        id: auth.profile.id,
        fullName: auth.profile.full_name,
        email: auth.profile.email,
        role: auth.profile.role,
      }}
      item={formattedItem}
      initialProgressSeconds={progress?.progress_seconds || 0}
      related={formattedRelated}
    />
  );
}
