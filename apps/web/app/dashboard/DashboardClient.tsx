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
      className="group flex w-[250px] sm:w-[276px] shrink-0 flex-col overflow-hidden rounded-[12px] border border-[#E7DFD0] bg-white shadow-[0_10px_30px_rgba(17,17,17,0.08)] transition-colors duration-200 hover:border-[#8B7D66]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F1E8]">
        <img
          src={cover}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          aria-hidden="true"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#FCFBF7]/95 text-[11px] text-[#111111] shadow-[0_4px_12px_rgba(17,17,17,0.12)]"
        >
          ▶
        </span>
      </div>

      {(showProgress || pct > 0) && (
        <div className="h-1 w-full bg-[#F5F1E8]">
          <div className="h-full bg-[#E7C86E]" style={{ width: `${Math.max(pct, 8)}%` }} />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <span className="inline-block rounded-full bg-[#F5F1E8] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-[#5B4F40]">
            {showProgress && remainingMin > 0
              ? `${remainingMin} min left`
              : item.category?.name || item.content_type.replace(/_/g, ' ')}
          </span>
          <h3 className="mt-2 [font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-lg font-semibold leading-[1.2] tracking-[-0.02em] text-[#111111] line-clamp-1">
            {item.title}
          </h3>
        </div>
        <p className="mt-3 text-xs font-medium underline text-[#111111] group-hover:text-[#8B7D66]">
          Watch film
        </p>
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
      theme="studio"
      profile={profile}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      activeType={selectedType}
    >
      <div className="mx-auto max-w-[1200px] space-y-16 px-6 py-12 sm:py-16">
        {/* Editorial Studio Featured Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-block rounded-full bg-[#F5F1E8] px-3 py-1 text-xs font-semibold tracking-[0.04em] text-[#5B4F40]">
              SLUMFILMS · MEMBER SCREENING ROOM
            </span>
            <h1 className="mt-4 [font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-[2.25rem] sm:text-[3.5rem] leading-[1.05] tracking-[-0.03em] font-semibold text-[#111111]">
              {featured ? featured.title : 'SlumFilms Cinema & Archives'}
            </h1>
            <p className="mt-5 max-w-xl text-base sm:text-[1.125rem] leading-[1.7] text-[#5B4F40]">
              {featured
                ? featured.description
                : 'Stories crafted with dignity and vision — exclusive documentaries, original films, and creative series from the Slum Art Foundation community.'}
            </p>
            <p className="mt-3 text-xs font-semibold tracking-[0.03em] text-[#7D6E58]">
              {featured
                ? `${featured.category?.name || featured.content_type.replace(/_/g, ' ')} · ${formatDuration(featured.duration_seconds)} · Premium Access`
                : 'Documentaries · Original Films · Creative Education'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {featured ? (
                <>
                  <Link
                    href={`/dashboard/content/${featured.slug}`}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#E7C86E] px-6 py-3 text-[13px] font-semibold tracking-[0.03em] text-[#111111] transition hover:bg-[#DFBE58]"
                  >
                    ▶ {featured.watchProgress && featured.watchProgress.progressSeconds > 0 ? 'Resume Film' : 'Watch Film'}
                  </Link>
                  <Link
                    href={`/dashboard/content/${featured.slug}`}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CEC3AE] bg-transparent px-6 py-3 text-[13px] font-semibold tracking-[0.03em] text-[#111111] transition hover:border-[#8B7D66]"
                  >
                    View Notes
                  </Link>
                </>
              ) : (
                profile.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#E7C86E] px-6 py-3 text-[13px] font-semibold tracking-[0.03em] text-[#111111] transition hover:bg-[#DFBE58]"
                  >
                    Upload First Film in Admin →
                  </Link>
                )
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[12px] border border-[#E7DFD0] bg-white p-2.5 shadow-[0_10px_30px_rgba(17,17,17,0.08)]">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#F5F1E8]">
                <img
                  src={featuredBackdrop}
                  alt={featured?.title || 'SlumFilms Featured Screening'}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex items-center justify-between px-2 pt-3 pb-1 text-xs text-[#5B4F40]">
                <span className="font-semibold tracking-[0.04em] uppercase">SlumFilms Originals</span>
                <span>{featured ? formatDuration(featured.duration_seconds) : 'Official Library'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Continue Watching Rail */}
        {continueWatching.length > 0 && !searchQuery && !selectedType && (
          <section>
            <div className="mb-6 flex items-end justify-between border-b border-[#E7DFD0] pb-4">
              <h2 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-[1.75rem] sm:text-[2.25rem] leading-[1.1] tracking-[-0.02em] font-semibold text-[#111111]">
                Continue Watching
              </h2>
              <button
                type="button"
                onClick={() => setSelectedType('')}
                className="text-xs font-semibold underline text-[#111111] hover:text-[#8B7D66]"
              >
                All films
              </button>
            </div>
            <div className="no-scrollbar flex gap-6 overflow-x-auto pb-4">
              {continueWatching.map((item) => (
                <MediaCard key={item.id} item={item} showProgress />
              ))}
            </div>
          </section>
        )}

        {/* Restrained Single-Action Task Notice (only rendered if an open task is assigned) */}
        {nextTask && (
          <section className="rounded-[12px] border border-[#E7DFD0] bg-[#F5F1E8] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] uppercase text-[#8B7D66]">
                  Member Task Assignment
                </p>
                <h3 className="mt-1 [font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-xl font-semibold text-[#111111]">
                  {nextTask.title}
                </h3>
                {nextTask.deadline && (
                  <p className="mt-1 text-xs text-[#5B4F40]">
                    Due {new Date(nextTask.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>
              <Link
                href="/dashboard/tasks"
                className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#E7C86E] px-6 text-xs font-semibold tracking-[0.03em] text-[#111111] transition hover:bg-[#DFBE58]"
              >
                Open Task →
              </Link>
            </div>
          </section>
        )}

        {/* Mobile Search + Minimal Category Filter Strip */}
        <section className="space-y-4">
          <div className="md:hidden">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films..."
              aria-label="Search streaming content mobile"
              className="w-full rounded-full border border-[#CEC3AE] bg-white px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#7D6E58] outline-none focus:border-[#8B7D66]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
                className={`rounded-full px-4 py-2 text-[12px] font-semibold tracking-[0.03em] transition ${
                  selectedType === chip.id
                    ? 'bg-[#E7C86E] text-[#111111]'
                    : 'border border-[#CEC3AE] bg-transparent text-[#5B4F40] hover:border-[#8B7D66] hover:text-[#111111]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </section>

        {/* Loading / Empty / Filtered / Categorized Library */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 animate-pulse rounded-[12px] border border-[#E7DFD0] bg-[#F5F1E8]"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-[12px] border border-[#E7DFD0] bg-white p-12 text-center shadow-[0_10px_30px_rgba(17,17,17,0.08)]">
            <span className="inline-block rounded-full bg-[#F5F1E8] px-3 py-1 text-xs font-semibold tracking-[0.04em] text-[#5B4F40]">
              LIBRARY ARCHIVE
            </span>
            <h2 className="mt-4 [font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-2xl sm:text-3xl font-semibold text-[#111111]">
              {searchQuery
                ? `No titles match "${searchQuery}"`
                : 'Your screening room is ready.'}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-[1.6] text-[#5B4F40]">
              {searchQuery
                ? 'Try clearing your search or selecting another collection filter.'
                : 'Published films, documentaries, and creative lessons uploaded by Slum Art administrators will appear here automatically.'}
            </p>
          </div>
        ) : searchQuery || selectedType ? (
          <section>
            <div className="mb-6 border-b border-[#E7DFD0] pb-4">
              <h2 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-[1.75rem] sm:text-[2.25rem] leading-[1.1] tracking-[-0.02em] font-semibold text-[#111111]">
                {searchQuery ? `Search Results (${items.length})` : `Selected Library (${items.length})`}
              </h2>
            </div>
            <div className="flex flex-wrap gap-6">
              {items.map((item) => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : (
          <>
            {/* Trending Now */}
            <section>
              <div className="mb-6 flex items-end justify-between border-b border-[#E7DFD0] pb-4">
                <h2 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-[1.75rem] sm:text-[2.25rem] leading-[1.1] tracking-[-0.02em] font-semibold text-[#111111]">
                  Featured Screening
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedType('movie')}
                  className="text-xs font-semibold underline text-[#111111] hover:text-[#8B7D66]"
                >
                  Browse movies
                </button>
              </div>
              <div className="no-scrollbar flex gap-6 overflow-x-auto pb-4">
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
                  <div className="mb-6 flex items-end justify-between border-b border-[#E7DFD0] pb-4">
                    <h2 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-[1.75rem] sm:text-[2.25rem] leading-[1.1] tracking-[-0.02em] font-semibold text-[#111111]">
                      {cat.name}
                    </h2>
                    <span className="text-xs text-[#5B4F40]">{catItems.length} films</span>
                  </div>
                  <div className="no-scrollbar flex gap-6 overflow-x-auto pb-4">
                    {catItems.map((item) => (
                      <MediaCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              );
            })}

            {/* Curated Collections Editorial Cards */}
            <section>
              <div className="mb-6 flex items-end justify-between border-b border-[#E7DFD0] pb-4">
                <h2 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-[1.75rem] sm:text-[2.25rem] leading-[1.1] tracking-[-0.02em] font-semibold text-[#111111]">
                  Curated Collections
                </h2>
                <span className="rounded-full bg-[#F5F1E8] px-3 py-1 text-xs font-semibold tracking-[0.04em] text-[#5B4F40]">
                  STUDIO SELECTION
                </span>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  {
                    title: 'Creative Africa',
                    type: 'documentary',
                    img: '/slumart-ui/foundation/youth-collage-future.jpg',
                    desc: 'Documentary portraits of art in underserved neighborhoods.',
                  },
                  {
                    title: 'Stories That Inspire',
                    type: 'movie',
                    img: '/slumart-ui/foundation/pet-bottle-school-founder.jpg',
                    desc: 'Narrative films and creator spotlights from Lagos.',
                  },
                  {
                    title: 'The Art of Change',
                    type: 'exclusive',
                    img: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
                    desc: 'Exclusive member retrospectives and festival releases.',
                  },
                ].map((col) => (
                  <button
                    key={col.title}
                    type="button"
                    onClick={() => setSelectedType(col.type)}
                    className="group overflow-hidden rounded-[12px] border border-[#E7DFD0] bg-white text-left shadow-[0_10px_30px_rgba(17,17,17,0.08)] transition hover:border-[#8B7D66]"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#F5F1E8]">
                      <img
                        src={col.img}
                        alt={col.title}
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <span className="inline-block rounded-full bg-[#F5F1E8] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-[#5B4F40]">
                        Collection
                      </span>
                      <h3 className="mt-2.5 [font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-xl font-semibold leading-[1.2] text-[#111111]">
                        {col.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.5] text-[#5B4F40]">{col.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Editorial Index Lists: Popular This Week & Recently Added */}
            <section className="grid gap-8 md:grid-cols-2">
              <div className="rounded-[12px] border border-[#E7DFD0] bg-white p-6 shadow-[0_10px_30px_rgba(17,17,17,0.08)]">
                <div className="mb-5 flex items-center justify-between border-b border-[#E7DFD0] pb-3">
                  <h3 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-xl font-semibold text-[#111111]">
                    Popular This Week
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedType('')}
                    className="text-xs font-semibold underline text-[#111111] hover:text-[#8B7D66]"
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-3">
                  {items.slice(0, 3).map((item, idx) => (
                    <Link
                      key={item.id}
                      href={`/dashboard/content/${item.slug}`}
                      className="flex items-center gap-4 rounded-[8px] border border-[#E7DFD0] bg-[#FCFBF7] p-3 transition hover:border-[#8B7D66]"
                    >
                      <span className="w-5 text-center [font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-sm font-semibold text-[#7D6E58]">
                        0{idx + 1}
                      </span>
                      <img
                        src={item.thumbnail_url || item.poster_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                        alt={item.title}
                        className="h-12 w-12 shrink-0 rounded-[4px] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#111111]">{item.title}</p>
                        <p className="text-xs text-[#5B4F40]">
                          {item.category?.name || item.content_type.replace(/_/g, ' ')} ·{' '}
                          {formatDuration(item.duration_seconds)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-[12px] border border-[#E7DFD0] bg-white p-6 shadow-[0_10px_30px_rgba(17,17,17,0.08)]">
                <div className="mb-5 flex items-center justify-between border-b border-[#E7DFD0] pb-3">
                  <h3 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-xl font-semibold text-[#111111]">
                    Recently Added
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedType('')}
                    className="text-xs font-semibold underline text-[#111111] hover:text-[#8B7D66]"
                  >
                    View all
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
                        className="flex items-center gap-4 rounded-[8px] border border-[#E7DFD0] bg-[#FCFBF7] p-3 transition hover:border-[#8B7D66]"
                      >
                        <img
                          src={item.thumbnail_url || item.poster_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                          alt={item.title}
                          className="h-12 w-12 shrink-0 rounded-[4px] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#111111]">{item.title}</p>
                          <div className="mt-0.5 flex items-center gap-2">
                            <span className="text-xs text-[#5B4F40]">
                              {item.category?.name || item.content_type.replace(/_/g, ' ')}
                            </span>
                            <span className="rounded-full bg-[#E7C86E] px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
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
