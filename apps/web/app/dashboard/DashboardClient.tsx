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

interface NextTaskSummary {
  id: string;
  title: string;
  priority: string;
  deadline: string | null;
  assignmentStatus: string;
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return 'Feature';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h ${rem}m`;
}

function MediaCard({ item, showProgress = false }: { item: MediaItem; showProgress?: boolean }) {
  const cover = item.thumbnail_url || item.poster_url || '/slumart-ui/pet-school-unveiling-1600.jpg';
  const pct =
    item.watchProgress && item.duration_seconds > 0
      ? Math.min(100, Math.round((item.watchProgress.progressSeconds / item.duration_seconds) * 100))
      : 0;
  const remainingMin =
    item.watchProgress && item.duration_seconds > item.watchProgress.progressSeconds
      ? Math.max(1, Math.round((item.duration_seconds - item.watchProgress.progressSeconds) / 60))
      : 0;

  return (
    <Link
      href={`/dashboard/content/${item.slug}`}
      className="group flex w-[235px] sm:w-[270px] shrink-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#141414] transition-colors duration-200 hover:border-[#F5A000]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
        <img
          src={cover}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          aria-hidden="true"
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-xs text-[#F5A000] border border-white/15"
        >
          ▶
        </span>
      </div>

      {(showProgress || pct > 0) && (
        <div className="h-1 w-full bg-white/10">
          <div className="h-full bg-[#F5A000]" style={{ width: `${Math.max(pct, 8)}%` }} />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="text-sm font-semibold text-white line-clamp-1">{item.title}</h3>
          <p className="mt-1 text-xs text-white/55 line-clamp-1">
            {showProgress && remainingMin > 0
              ? `${remainingMin} min left`
              : item.category?.name || item.content_type.replace(/_/g, ' ')}
          </p>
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
  const [nextTask, setNextTask] = useState<NextTaskSummary | null>(null);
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

    Promise.all([
      fetch(`/api/dashboard/content?${params.toString()}`, { cache: 'no-store' }).then((r) => r.json()),
      fetch('/api/dashboard/tasks', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([contentJson, taskJson]) => {
        if (!active) return;
        if (contentJson?.ok) {
          setFeatured(contentJson.featured || null);
          setContinueWatching(contentJson.continueWatching || []);
          setCategories(contentJson.categories || []);
          setItems(contentJson.items || []);
        }
        if (taskJson?.ok && Array.isArray(taskJson.tasks)) {
          const open = taskJson.tasks.find(
            (t: { submission_status?: string; assignment_status?: string; task_status?: string }) =>
              t.assignment_status !== 'COMPLETED' && t.submission_status !== 'APPROVED'
          );
          if (open) {
            setNextTask({
              id: open.id,
              title: open.title,
              priority: open.priority || 'normal',
              deadline: open.deadline || null,
              assignmentStatus: open.assignment_status || 'NEW',
            });
          } else {
            setNextTask(null);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchQuery, selectedType]);

  const featuredBackdrop =
    featured?.poster_url || featured?.thumbnail_url || '/slumart-ui/foundation/youth-collage-future.jpg';

  return (
    <DashboardShell
      profile={profile}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      activeType={selectedType}
    >
      <div className="mx-auto max-w-[1360px] space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Context Subheader & Page Title */}
        <div>
          <div className="flex items-center justify-between text-xs text-white/50 mb-4 border-b border-white/10 pb-3">
            <span>Slum Art Foundation</span>
            <span className="uppercase tracking-[0.06em]">Member Space</span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F5A000]">
            The Slum Art Foundation
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-white">
            Home
          </h1>
          <p className="mt-1 text-sm text-white/65">
            Discover African stories and the people behind them.
          </p>
        </div>

        {/* Split Featured Exclusive Card (reference layout adapted to Black / Yellow theme) */}
        <section className="overflow-hidden rounded-2xl border border-white/15 bg-[#141414]">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
              <div>
                <span className="inline-flex items-center rounded-full bg-[#F5A000] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111]">
                  Featured Exclusive
                </span>
                <h2 className="mt-4 text-3xl sm:text-[2.35rem] leading-[1.1] font-bold tracking-[-0.02em] text-white">
                  {featured ? featured.title : 'Member Cinema & Creative Archives'}
                </h2>
                <p className="mt-3 max-w-lg text-sm sm:text-base leading-[1.6] text-white/75">
                  {featured
                    ? featured.description
                    : 'Discover stories, creativity and culture through the lens of our people. Films uploaded by administrators appear here.'}
                </p>
                <p className="mt-4 text-xs font-medium text-white/55">
                  {featured
                    ? `${featured.category?.name || featured.content_type.replace(/_/g, ' ')} · ${formatDuration(featured.duration_seconds)} · Members only`
                    : 'Documentaries · Series · Creative Education'}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {featured ? (
                    <>
                      <Link
                        href={`/dashboard/content/${featured.slug}`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                      >
                        ▶ {featured.watchProgress && featured.watchProgress.progressSeconds > 0 ? 'Resume Now' : 'Play Now'}
                      </Link>
                      <Link
                        href={`/dashboard/content/${featured.slug}`}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/5 px-5 text-sm font-semibold text-white transition hover:border-[#F5A000] hover:text-[#F5A000]"
                      >
                        ⓘ More Info
                      </Link>
                    </>
                  ) : (
                    profile.role === 'admin' && (
                      <Link
                        href="/admin"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
                      >
                        Upload First Film in Admin →
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="relative min-h-[260px] lg:min-h-[360px] bg-black lg:col-span-6">
              <img
                src={featuredBackdrop}
                alt={featured?.title || 'Slum Art Member Cinema'}
                className="h-full w-full object-cover object-top"
              />
              <span className="absolute bottom-4 left-4 rounded-md bg-black/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white border border-white/15">
                SLUM ART | ORIGINALS
              </span>
            </div>
          </div>
        </section>

        {/* Continue Watching Rail */}
        {continueWatching.length > 0 && !searchQuery && !selectedType && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Continue Watching</h2>
              <button
                type="button"
                onClick={() => setSelectedType('')}
                className="text-xs font-semibold text-[#F5A000] hover:underline"
              >
                See All →
              </button>
            </div>
            <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
              {continueWatching.map((item) => (
                <MediaCard key={item.id} item={item} showProgress />
              ))}
            </div>
          </section>
        )}

        {/* Inline Next Assigned Task Banner (only rendered when member has an active assigned task) */}
        {nextTask && (
          <section className="rounded-2xl border border-[#F5A000]/30 bg-[#141414] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#F5A000]">Your Next Task</p>
                <h3 className="mt-1 text-base font-bold text-white">{nextTask.title}</h3>
                {nextTask.deadline && (
                  <p className="mt-0.5 text-xs text-white/55">
                    Due {new Date(nextTask.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-[#F5A000]/15 px-3 py-1 text-xs font-semibold capitalize text-[#F5A000]">
                  {nextTask.priority} Priority
                </span>
                <span className="rounded-full border border-white/15 bg-[#1F1F1F] px-3 py-1 text-xs font-semibold text-white/80">
                  {nextTask.assignmentStatus.replace(/_/g, ' ')}
                </span>
                <Link
                  href="/dashboard/tasks"
                  className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#F5A000] px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#E09200]"
                >
                  View Task ↗
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Category Filter Pills (Mobile + Desktop accessibility) */}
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
                  ? 'bg-[#F5A000] text-[#111111]'
                  : 'border border-white/15 bg-[#141414] text-white/75 hover:border-[#F5A000] hover:text-white'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Loading / Empty / Filtered / Categorized Library */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-xl border border-white/10 bg-[#141414]"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-white/15 bg-[#141414] p-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F5A000]">
              Catalog Ready
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              {searchQuery
                ? `No titles match "${searchQuery}"`
                : 'No published content is live yet.'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/70">
              {searchQuery
                ? 'Try clearing your search or selecting another category filter.'
                : 'Published films, documentaries, and creative lessons uploaded by the administrator will appear here automatically.'}
            </p>
          </div>
        ) : searchQuery || selectedType ? (
          <section>
            <h2 className="mb-4 text-lg font-bold text-white">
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
            {/* Trending Now */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Trending Now</h2>
                <button
                  type="button"
                  onClick={() => setSelectedType('movie')}
                  className="text-xs font-semibold text-[#F5A000] hover:underline"
                >
                  See All →
                </button>
              </div>
              <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
                {items.slice(0, 10).map((item) => (
                  <MediaCard key={item.id} item={item} />
                ))}
              </div>
            </section>

            {/* Category Rails (African Stories, Creative Education, Behind the Scenes, etc.) */}
            {categories.map((cat) => {
              const catItems = items.filter((m) => m.category_id === cat.id);
              if (catItems.length === 0) return null;
              return (
                <section key={cat.id}>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white">{cat.name}</h2>
                    <span className="text-xs text-white/50">{catItems.length} titles</span>
                  </div>
                  <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
                    {catItems.map((item) => (
                      <MediaCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              );
            })}

            {/* Featured Collections 3-Column Strip (adapted to Dark + Yellow) */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Featured Collections</h2>
                <span className="text-xs font-semibold text-[#F5A000]">Curated Playlists</span>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                {[
                  {
                    title: 'Creative Africa',
                    type: 'documentary',
                    img: '/slumart-ui/foundation/youth-collage-future.jpg',
                    accent: 'border-white/15 bg-[#141414]',
                  },
                  {
                    title: 'Stories That Inspire',
                    type: 'movie',
                    img: '/slumart-ui/foundation/pet-bottle-school-founder.jpg',
                    accent: 'border-[#F5A000]/40 bg-[#1A160B]',
                  },
                  {
                    title: 'The Art of Change',
                    type: 'exclusive',
                    img: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
                    accent: 'border-white/15 bg-[#141414]',
                  },
                ].map((col) => (
                  <button
                    key={col.title}
                    type="button"
                    onClick={() => setSelectedType(col.type)}
                    className={`group overflow-hidden rounded-2xl border text-left transition hover:border-[#F5A000] ${col.accent}`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-black">
                      <img
                        src={col.img}
                        alt={col.title}
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-base font-bold text-white">{col.title}</h3>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#F5A000]">
                        Curated Collection
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Bottom 2-Column Compact Rankings: Popular This Week & Recently Added */}
            <section className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#141414] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">Popular This Week</h3>
                  <button
                    type="button"
                    onClick={() => setSelectedType('')}
                    className="text-xs font-semibold text-[#F5A000] hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3">
                  {items.slice(0, 3).map((item, idx) => (
                    <Link
                      key={item.id}
                      href={`/dashboard/content/${item.slug}`}
                      className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#0F0F0F] p-2.5 transition hover:border-[#F5A000]"
                    >
                      <span className="w-5 text-center text-xs font-bold text-white/40">
                        #{idx + 1}
                      </span>
                      <img
                        src={item.thumbnail_url || item.poster_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                        alt={item.title}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                        <p className="text-xs text-white/55">
                          {item.category?.name || item.content_type.replace(/_/g, ' ')} ·{' '}
                          {formatDuration(item.duration_seconds)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#141414] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">Recently Added</h3>
                  <button
                    type="button"
                    onClick={() => setSelectedType('')}
                    className="text-xs font-semibold text-[#F5A000] hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3">
                  {[...items]
                    .sort(
                      (a, b) =>
                        new Date(b.release_date || 0).getTime() -
                        new Date(a.release_date || 0).getTime()
                    )
                    .slice(0, 3)
                    .map((item) => (
                      <Link
                        key={item.id}
                        href={`/dashboard/content/${item.slug}`}
                        className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-[#0F0F0F] p-2.5 transition hover:border-[#F5A000]"
                      >
                        <img
                          src={item.thumbnail_url || item.poster_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                          alt={item.title}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                          <div className="mt-0.5 flex items-center gap-2">
                            <span className="text-xs text-white/55">
                              {item.category?.name || item.content_type.replace(/_/g, ' ')}
                            </span>
                            <span className="rounded-full bg-[#F5A000] px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                              New
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
