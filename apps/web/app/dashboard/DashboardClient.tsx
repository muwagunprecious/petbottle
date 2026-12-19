'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';

export interface MediaItem {
  id: string;
  title: string;
  slug: string;
  description: string;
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
  category: { id: string; name: string; slug: string } | null;
  watchProgress: {
    progressSeconds: number;
    completed: boolean;
    lastWatchedAt: string;
  } | null;
}

export interface ContentCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return 'Feature';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h ${rem}m`;
}

function MediaCard({ item }: { item: MediaItem }) {
  const cover = item.thumbnail_url || item.poster_url || '/slumart-ui/pet-school-unveiling-1600.jpg';
  const pct =
    item.watchProgress && item.duration_seconds > 0
      ? Math.min(100, Math.round((item.watchProgress.progressSeconds / item.duration_seconds) * 100))
      : 0;

  return (
    <Link
      href={`/dashboard/content/${item.slug}`}
      className="group relative flex w-[250px] sm:w-[290px] shrink-0 flex-col overflow-hidden rounded-[8px] border border-white/15 bg-[#171717] transition-colors duration-200 hover:border-[#F5A000]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
        <img
          src={cover}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-[4px] bg-black/80 px-2 py-0.5 text-[11px] text-[#F5A000]">
          {item.category?.name || item.content_type.replace(/_/g, ' ')}
        </span>
        <span className="absolute right-3 bottom-3 rounded-[4px] bg-[#F5A000] px-2.5 py-1 text-xs font-medium text-[#111111]">
          ▶ Play
        </span>
      </div>

      {pct > 0 && (
        <div className="h-1 w-full bg-white/10">
          <div className="h-full bg-[#F5A000]" style={{ width: `${pct}%` }} />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="text-base font-medium text-white line-clamp-1">{item.title}</h3>
          <p className="mt-1 text-xs text-white/70 line-clamp-2">{item.description}</p>
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-white/55">
          <span>{formatDuration(item.duration_seconds)}</span>
          <span>{item.content_rating}</span>
        </div>
      </div>
    </Link>
  );
}

interface DashboardClientProps {
  profile: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
  initialType?: string;
  initialQuery?: string;
}

export function DashboardClient({
  profile,
  initialType = '',
  initialQuery = '',
}: DashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedType, setSelectedType] = useState(initialType);
  const [featured, setFeatured] = useState<MediaItem | null>(null);
  const [continueWatching, setContinueWatching] = useState<MediaItem[]>([]);
  const [categories, setCategories] = useState<ContentCategory[]>([]);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedType(initialType);
  }, [initialType]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedType) params.set('type', selectedType);

    fetch(`/api/dashboard/content?${params.toString()}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.ok) return;
        setFeatured(json.featured || null);
        setContinueWatching(json.continueWatching || []);
        setCategories(json.categories || []);
        setItems(json.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchQuery, selectedType]);

  const featuredBackdrop =
    featured?.poster_url || featured?.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg';

  return (
    <DashboardShell profile={profile} searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      {/* Featured Cinema Hero */}
      <section className="relative min-h-[420px] md:min-h-[500px] overflow-hidden border-b border-white/10 bg-[#111111]">
        <img
          src={featuredBackdrop}
          alt={featured?.title || 'Slum Art Foundation Member Cinema'}
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative mx-auto flex min-h-[420px] md:min-h-[500px] max-w-[1400px] flex-col justify-end px-4 pb-12 pt-16 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#F5A000]">
            {featured ? featured.category?.name || 'Featured Release' : 'Member Streaming Library'}
          </p>

          <h1 className="mt-2 max-w-2xl text-[34px] sm:text-[42px] leading-[1.15] font-bold text-white">
            {featured ? featured.title : 'Member Cinema & Creative Archives'}
          </h1>

          <p className="mt-3 max-w-xl text-sm sm:text-base text-white/85 leading-relaxed">
            {featured
              ? featured.description
              : 'Administrators upload films, documentaries, behind-the-scenes episodes, and campaign releases here.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {featured ? (
              <>
                <Link
                  href={`/dashboard/content/${featured.slug}`}
                  className="inline-flex min-w-[130px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
                >
                  ▶ {featured.watchProgress && featured.watchProgress.progressSeconds > 0 ? 'Resume Film' : 'Play Now'}
                </Link>
                <Link
                  href={`/dashboard/content/${featured.slug}`}
                  className="inline-flex min-w-[130px] min-h-[44px] items-center justify-center rounded-[4px] border border-white/70 px-6 text-sm text-white transition hover:border-[#F5A000] hover:text-[#F5A000]"
                >
                  More Information
                </Link>
              </>
            ) : (
              profile.role === 'admin' && (
                <Link
                  href="/admin"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
                >
                  Upload First Film in Admin →
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: '', label: 'All Releases' },
            { id: 'movie', label: 'Movies' },
            { id: 'series', label: 'Series' },
            { id: 'documentary', label: 'Documentaries' },
            { id: 'education', label: 'Creative Education' },
            { id: 'behind_the_scenes', label: 'Behind the Scenes' },
            { id: 'exclusive', label: 'Exclusive' },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setSelectedType(chip.id)}
              className={`rounded-[4px] px-4 py-2 text-xs font-medium transition ${
                selectedType === chip.id
                  ? 'bg-[#F5A000] text-[#111111]'
                  : 'border border-white/15 bg-[#171717] text-white/80 hover:border-[#F5A000]'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Continue Watching */}
        {continueWatching.length > 0 && !searchQuery && !selectedType && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[22px] font-medium text-white">Continue Watching</h2>
              <span className="text-xs text-[#F5A000]">Resume playback</span>
            </div>
            <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
              {continueWatching.map((item) => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Loading or Empty State */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 animate-pulse rounded-[8px] border border-white/10 bg-[#171717]"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-[8px] border border-white/15 bg-[#171717] p-10 text-center">
            <p className="text-xs font-medium text-[#F5A000]">Catalog Ready</p>
            <h2 className="mt-2 text-2xl font-medium text-white">
              {searchQuery
                ? `No titles match "${searchQuery}"`
                : 'No published content is live yet.'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/75">
              {searchQuery
                ? 'Try clearing your search or selecting another category filter.'
                : 'Published films, documentaries, and creative lessons uploaded by the administrator will appear here automatically.'}
            </p>
          </div>
        ) : searchQuery || selectedType ? (
          <section>
            <h2 className="mb-4 text-[22px] font-medium text-white">
              {searchQuery ? `Search Results (${items.length})` : `Filtered Library (${items.length})`}
            </h2>
            <div className="flex flex-wrap gap-5">
              {items.map((item) => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : (
          <>
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[22px] font-medium text-white">Trending Now</h2>
                <span className="text-xs text-white/55">Recently added</span>
              </div>
              <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                {items.slice(0, 10).map((item) => (
                  <MediaCard key={item.id} item={item} />
                ))}
              </div>
            </section>

            {categories.map((cat) => {
              const catItems = items.filter((m) => m.category_id === cat.id);
              if (catItems.length === 0) return null;
              return (
                <section key={cat.id}>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-[22px] font-medium text-white">{cat.name}</h2>
                    <span className="text-xs text-white/55">{catItems.length} titles</span>
                  </div>
                  <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                    {catItems.map((item) => (
                      <MediaCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        )}
      </div>
    </DashboardShell>
  );
}
