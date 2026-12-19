import { NextResponse } from 'next/server';
import { cachedPublic } from '@/lib/fast-cache';
import { requireActiveMember } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const PUBLIC_MEDIA_COLS =
  'id, title, slug, description, category_id, content_type, tags, thumbnail_url, poster_url, streaming_provider, duration_seconds, content_rating, featured, release_date, created_at';

export async function GET(request: Request) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const categorySlug = (url.searchParams.get('category') || '').trim();
  const contentType = (url.searchParams.get('type') || '').trim();
  const page = Math.max(1, Number(url.searchParams.get('page') || 1));
  const limit = Math.min(48, Math.max(6, Number(url.searchParams.get('limit') || 24)));

  const db = serviceClient();

  // Shared catalog cache absorbs bursts of 500+ concurrent dashboard requests.
  const catalog = await cachedPublic('dashboard-published-catalog', 60, async () => {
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
  });

  // Fetch per-user watch history outside shared cache.
  const { data: historyRows } = await db
    .from('watch_history')
    .select('content_id, progress_seconds, completed, last_watched_at')
    .eq('user_id', auth.profile.id)
    .order('last_watched_at', { ascending: false });

  const historyMap = new Map(
    (historyRows ?? []).map((h) => [
      h.content_id,
      { progressSeconds: h.progress_seconds, completed: h.completed, lastWatchedAt: h.last_watched_at },
    ])
  );

  const catBySlug = new Map(catalog.categories.map((c) => [c.slug, c]));
  const catById = new Map(catalog.categories.map((c) => [c.id, c]));

  let filtered = catalog.items;
  if (categorySlug && catBySlug.has(categorySlug)) {
    const catId = catBySlug.get(categorySlug)!.id;
    filtered = filtered.filter((m) => m.category_id === catId);
  }
  if (contentType) {
    filtered = filtered.filter((m) => m.content_type === contentType);
  }
  if (q) {
    filtered = filtered.filter((m) => {
      const catName = (catById.get(m.category_id || '')?.name || '').toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        (m.description || '').toLowerCase().includes(q) ||
        catName.includes(q) ||
        m.content_type.toLowerCase().includes(q) ||
        (Array.isArray(m.tags) && m.tags.some((t: string) => t.toLowerCase().includes(q)))
      );
    });
  }

  const total = filtered.length;
  const start = (page - 1) * limit;
  const paged = filtered.slice(start, start + limit).map((item) => ({
    ...item,
    category: catById.get(item.category_id || '') || null,
    watchProgress: historyMap.get(item.id) || null,
  }));

  const continueWatching = (historyRows ?? [])
    .filter((h) => !h.completed && h.progress_seconds > 0)
    .map((h) => {
      const item = catalog.items.find((m) => m.id === h.content_id);
      if (!item) return null;
      return {
        ...item,
        category: catById.get(item.category_id || '') || null,
        watchProgress: {
          progressSeconds: h.progress_seconds,
          completed: h.completed,
          lastWatchedAt: h.last_watched_at,
        },
      };
    })
    .filter(Boolean);

  const featured =
    catalog.items.find((m) => m.featured) || catalog.items[0] || null;

  return NextResponse.json({
    ok: true,
    featured: featured
      ? {
          ...featured,
          category: catById.get(featured.category_id || '') || null,
          watchProgress: historyMap.get(featured.id) || null,
        }
      : null,
    continueWatching,
    categories: catalog.categories,
    items: paged,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}
