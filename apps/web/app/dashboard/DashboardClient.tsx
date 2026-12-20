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

const SLUMART_SPOTLIGHT_SLIDES = [
  {
    eyebrow: 'SLUMFILMS ORIGINAL · DOCUMENTARY',
    title: 'Bottles to Classrooms',
    description:
      'Step inside Ijora Badia and follow Adetunwase Adenle as Slum Art youth turn discarded plastic bottles into radiant schools, film studios, and safe futures.',
    image: '/slumart-ui/pet-school-unveiling-1600.jpg',
    creator: 'Slum Art Foundation',
  },
  {
    eyebrow: 'SLUMFILMS · YOUTH VOICES',
    title: 'Art That Reclaims the Street',
    description:
      'Paintbrushes, cameras, skateboards, and recycled collages give forgotten children in Lagos a global voice through SlumFilms storytelling.',
    image: '/slumart-ui/foundation/youth-collage-future.jpg',
    creator: 'Slum Art Studios',
  },
  {
    eyebrow: 'SLUMFILMS · #MYFREEDOMDAY',
    title: 'Portraits of Freedom',
    description:
      'Behind the lens of our global CNN feature: young Slum Art storytellers crafting portraits of hope to build 36 PET-bottle schools across Nigeria.',
    image: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
    creator: 'Slum Art Documentary Unit',
  },
];

const FALLBACK_POSTER_COVERS = [
  '/slumart-ui/pet-glide/pet-9.jpg',
  '/slumart-ui/pet-glide/pet-1.jpg',
  '/slumart-ui/pet-glide/pet-10.jpg',
  '/slumart-ui/pet-school-kids.jpg',
  '/slumart-ui/foundation/pet-bottle-wall-team.jpg',
  '/slumart-ui/story-children-art.jpg',
];

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return 'Feature';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h ${rem}m`;
}

function PosterCard({
  item,
  index = 0,
  isResume = false,
}: {
  item: MediaItem;
  index?: number;
  isResume?: boolean;
}) {
  const cover =
    item.poster_url ||
    item.thumbnail_url ||
    FALLBACK_POSTER_COVERS[index % FALLBACK_POSTER_COVERS.length]!;
  const pct =
    item.watchProgress && item.duration_seconds > 0
      ? Math.min(100, Math.round((item.watchProgress.progressSeconds / item.duration_seconds) * 100))
      : 0;
  const remainingMin =
    item.watchProgress && item.duration_seconds > item.watchProgress.progressSeconds
      ? Math.max(1, Math.round((item.duration_seconds - item.watchProgress.progressSeconds) / 60))
      : 0;

  return (
    <div className="group flex w-[184px] sm:w-[214px] shrink-0 flex-col">
      <Link
        href={`/dashboard/content/${item.slug}`}
        className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#121212] transition duration-200 group-hover:border-[#F5A000]"
      >
        <img
          src={cover}
          alt={item.title}
          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {item.featured && !isResume && (
          <span className="absolute left-0 top-3 bg-[#E50914] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
            ORIGINAL
          </span>
        )}
        {isResume && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-black/80 border border-[#F5A000]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#F5A000]">
            {remainingMin > 0 ? `${remainingMin}m left` : `${Math.max(pct, 5)}%`}
          </span>
        )}

        {(isResume || pct > 0) && (
          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/20">
            <div className="h-full bg-[#E50914]" style={{ width: `${Math.max(pct, 10)}%` }} />
          </div>
        )}
      </Link>

      <div className="mt-2.5 flex items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1C1C1C] text-[10px] font-bold text-[#F5A000] border border-white/15">
          S
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-white">{item.title}</h3>
          <p className="truncate text-[11px] text-white/55">
            {item.category?.name || item.content_type.replace(/_/g, ' ')} · {formatDuration(item.duration_seconds)}
          </p>
        </div>
      </div>

      <Link
        href={`/dashboard/content/${item.slug}`}
        className="mt-2.5 inline-flex h-9 w-full items-center justify-center rounded-full bg-[#E50914] text-xs font-bold text-white transition hover:bg-[#C70812]"
      >
        {isResume ? 'Resume' : 'Watch Now'}
      </Link>
    </div>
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
  const [heroIdx, setHeroIdx] = useState(0);

  useEffect(() => {
    setSelectedType(initialType);
  }, [initialType]);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % SLUMART_SPOTLIGHT_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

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
            (t: { submission_status?: string; assignment_status?: string }) =>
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

  const currentSlide = SLUMART_SPOTLIGHT_SLIDES[heroIdx]!;
  const heroTitle = featured ? featured.title : currentSlide.title;
  const heroDesc = featured ? featured.description : currentSlide.description;
  const heroEyebrow = featured
    ? `${featured.category?.name || featured.content_type.replace(/_/g, ' ')} · ${formatDuration(featured.duration_seconds)}`
    : currentSlide.eyebrow;
  const heroBackdrop = featured
    ? featured.poster_url || featured.thumbnail_url || currentSlide.image
    : currentSlide.image;

  return (
    <DashboardShell
      theme="studio"
      profile={profile}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      activeType={selectedType}
    >
      <div className="bg-[#000000] text-white overflow-x-hidden">
        {/* Full-Bleed Dark Showrunner-Inspired SlumFilms Cinema Hero */}
        <section className="relative min-h-[460px] sm:min-h-[540px] w-full overflow-hidden border-b border-white/10 bg-black">
          <img
            src={heroBackdrop}
            alt={heroTitle}
            className="absolute inset-0 h-full w-full object-cover object-top md:object-right transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/45" />

          <div className="relative mx-auto flex min-h-[460px] sm:min-h-[540px] max-w-[1400px] flex-col justify-between px-4 py-10 sm:px-6 lg:px-8">
            <div className="my-auto max-w-xl">
              <div className="inline-flex items-center gap-2 rounded border border-[#E50914]/60 bg-[#E50914]/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-white">
                <span>SLUMFILMS</span>
                <span className="text-white/60">×</span>
                <span className="text-[#F5A000]">SLUM ART</span>
              </div>

              <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.25rem] leading-[1.06] font-extrabold tracking-[-0.02em] text-white">
                {heroTitle}
              </h1>

              <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[#F5A000]">
                {heroEyebrow}
              </p>

              <p className="mt-3 text-sm sm:text-base leading-[1.6] text-white/80">
                {heroDesc}
              </p>

              <div className="mt-4 flex items-center gap-2.5 text-xs text-white/70">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1F1F1F] font-bold text-[#F5A000] border border-white/15">
                  S
                </span>
                <span>
                  Presented by <strong className="text-white">{currentSlide.creator}</strong>
                </span>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {featured ? (
                  <>
                    <Link
                      href={`/dashboard/content/${featured.slug}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-bold text-black transition hover:bg-[#F5A000]"
                    >
                      <span>▶</span>
                      <span>
                        {featured.watchProgress && featured.watchProgress.progressSeconds > 0
                          ? 'Resume Watching'
                          : 'Watch Now'}
                      </span>
                    </Link>
                    <Link
                      href={`/dashboard/content/${featured.slug}`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition hover:border-white/50"
                    >
                      More Info
                    </Link>
                  </>
                ) : (
                  <>
                    <a
                      href="#library"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-bold text-black transition hover:bg-[#F5A000]"
                    >
                      <span>▶</span>
                      <span>Browse Cinema</span>
                    </a>
                    {profile.role === 'admin' && (
                      <Link
                        href="/admin"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white transition hover:border-[#F5A000]"
                      >
                        Upload Film in Admin →
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>

            {!featured && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <button
                  type="button"
                  aria-label="Previous spotlight"
                  onClick={() =>
                    setHeroIdx(
                      (prev) => (prev - 1 + SLUMART_SPOTLIGHT_SLIDES.length) % SLUMART_SPOTLIGHT_SLIDES.length
                    )
                  }
                  className="px-2 text-xs text-white/60 hover:text-white"
                >
                  ‹
                </button>
                {SLUMART_SPOTLIGHT_SLIDES.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Spotlight ${idx + 1}`}
                    onClick={() => setHeroIdx(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === heroIdx ? 'w-6 bg-white' : 'w-1.5 bg-white/35 hover:bg-white/65'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  aria-label="Next spotlight"
                  onClick={() => setHeroIdx((prev) => (prev + 1) % SLUMART_SPOTLIGHT_SLIDES.length)}
                  className="px-2 text-xs text-white/60 hover:text-white"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </section>

        <div id="library" className="mx-auto max-w-[1400px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
          {/* Continue Watching — Always dedicated so members can see & resume videos they paused */}
          {!searchQuery && !selectedType && (
            <section aria-labelledby="continue-watching-heading">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 id="continue-watching-heading" className="text-lg sm:text-xl font-bold text-white">
                    Continue Watching
                  </h2>
                  <p className="text-xs text-white/55">
                    Pick up right where you paused before you left.
                  </p>
                </div>
                {continueWatching.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedType('')}
                    className="text-xs font-semibold text-white/75 hover:text-[#F5A000]"
                  >
                    See all ›
                  </button>
                )}
              </div>

              {continueWatching.length > 0 ? (
                <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                  {continueWatching.map((item, idx) => (
                    <PosterCard key={item.id} item={item} index={idx} isResume />
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0D0D0D] p-5">
                  <div className="flex items-center gap-4">
                    <img
                      src="/slumart-ui/pet-school-kids.jpg"
                      alt="Slum Art Cinema Preview"
                      className="h-14 w-20 shrink-0 rounded-lg object-cover object-top"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">No paused videos yet</p>
                      <p className="text-xs text-white/60">
                        Start any SlumFilms release below — your progress saves automatically so you can resume anytime.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Next Task Notice (rendered only when an active task assignment exists) */}
          {nextTask && (
            <section className="rounded-xl border border-[#F5A000]/30 bg-[#121212] p-5">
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
                <Link
                  href="/dashboard/tasks"
                  className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-xs font-bold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Open Task ↗
                </Link>
              </div>
            </section>
          )}

          {/* Mobile Search + Minimal Dark Category Filter Chips */}
          <div className="space-y-4">
            <div className="md:hidden">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SlumFilms..."
                aria-label="Search streaming content mobile"
                className="w-full rounded-full border border-white/15 bg-[#121212] px-4 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#F5A000]"
              />
            </div>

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
                      ? 'bg-[#E50914] text-white'
                      : 'border border-white/15 bg-[#111111] text-white/75 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Loading / Empty / Filtered / Poster Rails */}
          {loading ? (
            <div className="flex gap-5 overflow-hidden">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="aspect-[2/3] w-[195px] shrink-0 animate-pulse rounded-xl border border-white/10 bg-[#121212]"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {searchQuery ? `No titles match "${searchQuery}"` : 'Inside Slum Art'}
                </h2>
                <Link href="/projects" className="text-xs font-semibold text-white/70 hover:text-[#F5A000]">
                  Explore projects ›
                </Link>
              </div>
              <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                {[
                  {
                    title: 'PET-Bottle Classrooms',
                    sub: '36 States Campaign',
                    img: '/slumart-ui/pet-glide/pet-1.jpg',
                  },
                  {
                    title: 'Slum Art Youth Voices',
                    sub: 'Creative Empowerment',
                    img: '/slumart-ui/story-children-art.jpg',
                  },
                  {
                    title: 'Build With Me Wall',
                    sub: 'Adetunwase Adenle',
                    img: '/slumart-ui/pet-glide/pet-2.jpg',
                  },
                  {
                    title: 'CNN #MyFreedomDay',
                    sub: 'Recycled Portraits',
                    img: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
                  },
                  {
                    title: 'Food Clinic & Care',
                    sub: 'Community Impact',
                    img: '/slumart-ui/pet-glide/pet-9.jpg',
                  },
                ].map((card) => (
                  <div key={card.title} className="w-[184px] sm:w-[214px] shrink-0">
                    <div className="aspect-[2/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#121212]">
                      <img
                        src={card.img}
                        alt={card.title}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <h3 className="mt-2.5 truncate text-sm font-bold text-white">{card.title}</h3>
                    <p className="text-[11px] text-white/55">{card.sub}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : searchQuery || selectedType ? (
            <section>
              <h2 className="mb-4 text-lg sm:text-xl font-bold text-white">
                {searchQuery ? `Search Results (${items.length})` : `Filtered Releases (${items.length})`}
              </h2>
              <div className="flex flex-wrap gap-6">
                {items.map((item, idx) => (
                  <PosterCard key={item.id} item={item} index={idx} />
                ))}
              </div>
            </section>
          ) : (
            <>
              {/* Where to Start — Vertical Poster Row */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-bold text-white">Where to Start</h2>
                  <button
                    type="button"
                    onClick={() => setSelectedType('movie')}
                    className="text-xs font-semibold text-white/75 hover:text-[#F5A000]"
                  >
                    See all ›
                  </button>
                </div>
                <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                  {items.slice(0, 12).map((item, idx) => (
                    <PosterCard key={item.id} item={item} index={idx} />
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
                      <h2 className="text-lg sm:text-xl font-bold text-white">{cat.name}</h2>
                      <span className="text-xs text-white/50">{catItems.length} releases</span>
                    </div>
                    <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                      {catItems.map((item, idx) => (
                        <PosterCard key={item.id} item={item} index={idx} />
                      ))}
                    </div>
                  </section>
                );
              })}

              {/* Top Watched & Recently Added */}
              <section className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#0D0D0D] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">Top Watched</h3>
                    <button
                      type="button"
                      onClick={() => setSelectedType('')}
                      className="text-xs font-semibold text-[#F5A000] hover:underline"
                    >
                      See all ›
                    </button>
                  </div>
                  <div className="space-y-3">
                    {items.slice(0, 3).map((item, idx) => (
                      <Link
                        key={item.id}
                        href={`/dashboard/content/${item.slug}`}
                        className="flex items-center gap-3.5 rounded-lg border border-white/10 bg-[#141414] p-2.5 transition hover:border-[#E50914]"
                      >
                        <span className="w-5 text-center text-xs font-bold text-white/40">
                          #{idx + 1}
                        </span>
                        <img
                          src={
                            item.thumbnail_url ||
                            item.poster_url ||
                            FALLBACK_POSTER_COVERS[idx % FALLBACK_POSTER_COVERS.length]!
                          }
                          alt={item.title}
                          className="h-14 w-12 shrink-0 rounded object-cover"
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

                <div className="rounded-xl border border-white/10 bg-[#0D0D0D] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">Recently Added</h3>
                    <button
                      type="button"
                      onClick={() => setSelectedType('')}
                      className="text-xs font-semibold text-[#F5A000] hover:underline"
                    >
                      See all ›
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
                      .map((item, idx) => (
                        <Link
                          key={item.id}
                          href={`/dashboard/content/${item.slug}`}
                          className="flex items-center gap-3.5 rounded-lg border border-white/10 bg-[#141414] p-2.5 transition hover:border-[#E50914]"
                        >
                          <img
                            src={
                              item.thumbnail_url ||
                              item.poster_url ||
                              FALLBACK_POSTER_COVERS[idx % FALLBACK_POSTER_COVERS.length]!
                            }
                            alt={item.title}
                            className="h-14 w-12 shrink-0 rounded object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                            <div className="mt-0.5 flex items-center gap-2">
                              <span className="text-xs text-white/55">
                                {item.category?.name || item.content_type.replace(/_/g, ' ')}
                              </span>
                              <span className="rounded-full bg-[#E50914] px-2 py-0.5 text-[10px] font-bold text-white">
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
      </div>
    </DashboardShell>
  );
}
