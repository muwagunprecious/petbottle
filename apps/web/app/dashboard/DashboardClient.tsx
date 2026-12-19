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
      className="group relative flex w-[250px] sm:w-[290px] shrink-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#103F42] transition-all duration-300 md:hover:scale-[1.03] md:hover:border-[#09C9AC] md:hover:shadow-xl md:hover:shadow-[#092C2F]"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#092C2F]">
        <img
          src={cover}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#092C2F]/90 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-[#092C2F]/85 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#39E3C5] border border-white/10">
          {item.category?.name || item.content_type.replace(/_/g, ' ')}
        </span>
        <span className="absolute right-3 bottom-3 rounded-full bg-[#09C9AC] px-3 py-1 text-[11px] font-bold text-[#092C2F] shadow">
          ▶ Play
        </span>
      </div>

      {pct > 0 && (
        <div className="h-1 w-full bg-white/10">
          <div className="h-full bg-[#09C9AC]" style={{ width: `${pct}%` }} />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="font-display text-base font-bold text-white line-clamp-1">
            {item.title}
          </h3>
          <p className="mt-1 text-xs text-white/70 line-clamp-2">{item.description}</p>
        </div>
        <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase text-white/55">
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
      <section className="relative min-h-[420px] md:min-h-[520px] overflow-hidden border-b border-white/10 bg-[#092C2F]">
        <img
          src={featuredBackdrop}
          alt={featured?.title || 'Slum Art Foundation Member Cinema'}
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#092C2F] via-[#092C2F]/65 to-transparent" />
        <div className="relative mx-auto flex min-h-[420px] md:min-h-[520px] max-w-[1400px] flex-col justify-end px-4 pb-12 pt-16 sm:px-6 lg:px-8">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#09C9AC]/40 bg-[#092C2F]/80 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#39E3C5]">
            {featured ? featured.category?.name || 'Featured Release' : 'Member Streaming Library'}
          </span>

          <h1 className="mt-4 max-w-2xl font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
            {featured ? featured.title : 'Member Cinema & Creative Archives'}
          </h1>

          <p className="mt-3 max-w-xl text-sm sm:text-base text-white/80 leading-relaxed">
            {featured
              ? featured.description
              : 'Administrators upload films, documentaries, behind-the-scenes episodes, and campaign releases here.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {featured ? (
              <>
                <Link
                  href={`/dashboard/content/${featured.slug}`}
                  className="rounded-xl bg-[#09C9AC] px-6 py-3.5 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5]"
                >
                  ▶ {featured.watchProgress && featured.watchProgress.progressSeconds > 0 ? 'Resume Film' : 'Play Now'}
                </Link>
                <Link
                  href={`/dashboard/content/${featured.slug}`}
                  className="rounded-xl border border-white/25 bg-[#103F42]/80 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#39E3C5]"
                >
                  More Information
                </Link>
              </>
            ) : (
              profile.role === 'admin' && (
                <Link
                  href="/admin"
                  className="rounded-xl bg-[#09C9AC] px-6 py-3.5 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5]"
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
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedType === chip.id
                  ? 'bg-[#09C9AC] text-[#092C2F]'
                  : 'border border-white/15 bg-[#103F42] text-white/80 hover:border-[#09C9AC]'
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
              <h2 className="font-display text-xl font-bold text-white">Continue Watching</h2>
              <span className="font-mono text-xs text-[#39E3C5]">RESUME PLAYBACK</span>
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
                className="h-56 animate-pulse rounded-2xl border border-white/10 bg-[#103F42]/60"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#103F42] p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">
              Catalog Ready
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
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
            <h2 className="mb-4 font-display text-xl font-bold text-white">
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
            {/* Trending Rail */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Trending Now</h2>
                <span className="font-mono text-xs text-white/55">RECENTLY ADDED</span>
              </div>
              <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                {items.slice(0, 10).map((item) => (
                  <MediaCard key={item.id} item={item} />
                ))}
              </div>
            </section>

            {/* Category Rails */}
            {categories.map((cat) => {
              const catItems = items.filter((m) => m.category_id === cat.id);
              if (catItems.length === 0) return null;
              return (
                <section key={cat.id}>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-white">{cat.name}</h2>
                    <span className="font-mono text-xs text-white/55">{catItems.length} TITLES</span>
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
