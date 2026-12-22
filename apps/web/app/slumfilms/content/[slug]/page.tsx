import { notFound, redirect } from 'next/navigation';
import { getAuthenticatedProfile, isMemberEntitled } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';
import { SLUMFILMS_PUBLIC_SHOWCASE } from '@/lib/slumfilms-showcase';
import { SlumFilmPlayerClient } from '@/components/slumfilms/SlumFilmPlayerClient';
import type { MediaItem } from '@/components/slumfilms/SlumFilmsClient';

export const dynamic = 'force-dynamic';

export default async function SlumFilmContentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect(`/login?next=${encodeURIComponent(`/slumfilms/content/${slug}`)}`);
  }
  if (!isMemberEntitled(profile)) {
    if (!profile.member_access.verified_initial_payment) {
      redirect('/checkout');
    }
    redirect('/referral');
  }

  const entitled = true;
  const db = serviceClient();

  const cols =
    'id, title, slug, description, category_id, content_type, tags, thumbnail_url, poster_url, streaming_provider, duration_seconds, content_rating, featured, release_date';

  const { data: item } = await db
    .from('media_content')
    .select(cols)
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (item) {
    const [{ data: category }, { data: progress }, { data: related }] = await Promise.all([
      item.category_id
        ? db.from('content_categories').select('id, name, slug').eq('id', item.category_id).maybeSingle()
        : Promise.resolve({ data: null }),
      profile && entitled
        ? db
            .from('watch_history')
            .select('progress_seconds, completed, last_watched_at')
            .eq('user_id', profile.id)
            .eq('content_id', item.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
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
      <SlumFilmPlayerClient
        profile={
          profile
            ? {
                id: profile.id,
                fullName: profile.full_name,
                email: profile.email,
                role: profile.role,
              }
            : null
        }
        isEntitled={entitled}
        item={formattedItem}
        initialProgressSeconds={progress?.progress_seconds || 0}
        related={formattedRelated}
      />
    );
  }

  // Fallback to public Slum Art showcase film when DB item does not exist yet
  const showcase = SLUMFILMS_PUBLIC_SHOWCASE.find((s) => s.slug === slug);
  if (!showcase) notFound();

  const relatedShowcase: MediaItem[] = SLUMFILMS_PUBLIC_SHOWCASE.filter((s) => s.slug !== slug).map(
    ({ videoUrl: _v, ...rest }) => rest
  );

  const { videoUrl: _v, ...showcaseItem } = showcase;

  return (
    <SlumFilmPlayerClient
      profile={
        profile
          ? {
              id: profile.id,
              fullName: profile.full_name,
              email: profile.email,
              role: profile.role,
            }
          : null
      }
      isEntitled={entitled}
      item={showcaseItem}
      initialProgressSeconds={0}
      related={relatedShowcase}
    />
  );
}
