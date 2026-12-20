import { NextResponse } from 'next/server';
import { getAuthenticatedProfile, isMemberEntitled } from '@/lib/auth-membership';
import { cachedPublic } from '@/lib/fast-cache';
import { serviceClient } from '@/lib/server-payments';
import { SLUMFILMS_PUBLIC_SHOWCASE } from '@/lib/slumfilms-showcase';

const PUBLIC_MEDIA_COLS =
  'id, title, slug, description, category_id, content_type, tags, thumbnail_url, poster_url, streaming_provider, duration_seconds, content_rating, featured, release_date, created_at';

interface CatalogItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  content_type: string;
  tags: string[];
  thumbnail_url: string | null;
  poster_url: string | null;
  streaming_provider: string;
  duration_seconds: number;
  content_rating: string;
  featured: boolean;
  release_date: string | null;
  created_at: string | null;
  category: { id: string; name: string; slug: string } | null;
  watchProgress: { progressSeconds: number; completed: boolean; lastWatchedAt: string } | null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const contentType = (url.searchParams.get('type') || '').trim();
  const categorySlug = (url.searchParams.get('category') || '').trim();

  const [profile, catalog] = await Promise.all([
    getAuthenticatedProfile(request).catch(() => null),
    cachedPublic('dashboard-published-catalog', 60, async () => {
      try {
        const db = serviceClient();
        const [{ data: categories }, { data: items }] = await Promise.all([
          db.from('content_categories').select('id, name, slug, description, sort_order').order('sort_order'),
          db
            .from('media_content')
            .select(PUBLIC_MEDIA_COLS)
            .eq('published', true)
            .order('featured', { ascending: false })
            .order('created_at', { ascending: false }),
        ]);
        return {
          categories: categories ?? [],
          items: items ?? [],
        };
      } catch {
        return { categories: [], items: [] };
      }
    }),
  ]);

  const entitled = Boolean(profile && isMemberEntitled(profile));

  // If no DB releases are published yet, expose built-in public Slum Art showcase films for preview.
  const baseItems: CatalogItem[] =
    catalog.items.length > 0
      ? catalog.items.map((item) => ({
          ...item,
          tags: item.tags || [],
          category: catalog.categories.find((c) => c.id === item.category_id) || null,
          watchProgress: null,
        }))
      : SLUMFILMS_PUBLIC_SHOWCASE.map((s) => ({
          id: s.id,
          title: s.title,
          slug: s.slug,
          description: s.description,
          category_id: null,
          content_type: s.content_type,
          tags: s.tags,
          thumbnail_url: s.thumbnail_url,
          poster_url: s.poster_url,
          streaming_provider: s.streaming_provider,
          duration_seconds: s.duration_seconds,
          content_rating: s.content_rating,
          featured: s.featured,
          release_date: s.release_date,
          created_at: s.release_date,
          category: s.category,
          watchProgress: null,
        }));

  let continueWatching: CatalogItem[] = [];
  if (profile && entitled && catalog.items.length > 0) {
    try {
      const db = serviceClient();
      const { data: historyRows } = await db
        .from('watch_history')
        .select('content_id, progress_seconds, completed, last_watched_at')
        .eq('user_id', profile.id)
        .order('last_watched_at', { ascending: false });

      const historyMap = new Map(
        (historyRows ?? []).map((h) => [
          h.content_id,
          { progressSeconds: h.progress_seconds, completed: h.completed, lastWatchedAt: h.last_watched_at },
        ])
      );

      for (const item of baseItems) {
        item.watchProgress = historyMap.get(item.id) || null;
      }

      continueWatching = (historyRows ?? [])
        .filter((h) => !h.completed && h.progress_seconds > 0)
        .map((h) => baseItems.find((m) => m.id === h.content_id) || null)
        .filter((x): x is CatalogItem => x !== null);
    } catch {
      // ignore optional watch history error
    }
  }

  let filtered = baseItems;
  if (categorySlug) {
    filtered = filtered.filter((m) => m.category?.slug === categorySlug);
  }
  if (contentType) {
    filtered = filtered.filter((m) => m.content_type === contentType);
  }
  if (q) {
    filtered = filtered.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        (m.description || '').toLowerCase().includes(q) ||
        (m.category?.name || '').toLowerCase().includes(q) ||
        m.content_type.toLowerCase().includes(q) ||
        (Array.isArray(m.tags) && m.tags.some((t: string) => t.toLowerCase().includes(q)))
    );
  }

  const featured = baseItems.find((m) => m.featured) || baseItems[0] || null;

  return NextResponse.json({
    ok: true,
    isEntitled: entitled,
    authenticated: Boolean(profile),
    membershipStatus: profile?.membership_status || null,
    verifiedReferrals: profile?.member_access.verified_referral_count ?? 0,
    featured,
    continueWatching,
    categories: catalog.categories,
    items: filtered,
  });
}
