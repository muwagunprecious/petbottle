'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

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

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
}

interface SpotlightSlide {
  slug: string;
  title: string;
  ratingBadge: string;
  score: string;
  year: string;
  meta: string;
  description: string;
  image: string;
}

const DEFAULT_SPOTLIGHT_SLIDES: SpotlightSlide[] = [
  {
    slug: 'zik-of-africa-nnamdi-azikiwe',
    title: 'ZIK OF AFRICA',
    ratingBadge: '12+',
    score: '8.9',
    year: '1963',
    meta: '1 Season',
    description:
      'From journalism and pan-African defiance to becoming Nigeria’s first President — the story of Nnamdi Azikiwe and the birth of a republic.',
    image: '/slumart-ui/slumfilms/azikiwe-cover.webp',
  },
  {
    slug: 'the-reformer-murtala-muhammed',
    title: 'THE REFORMER',
    ratingBadge: '13+',
    score: '8.8',
    year: '1975',
    meta: 'Feature Film',
    description:
      'Two hundred decisive days that shook Lagos, carved Abuja onto the map, and reshaped Nigeria’s place across Africa.',
    image: '/slumart-ui/slumfilms/murtala-cover.webp',
  },
  {
    slug: 'the-return-olusegun-obasanjo',
    title: 'THE RETURN',
    ratingBadge: '12+',
    score: '8.6',
    year: '1999',
    meta: '2 Seasons',
    description:
      'Soldier, prisoner, and two-term democratic president — Olusegun Obasanjo’s dramatic journey back to Nigeria’s highest office.',
    image: '/slumart-ui/slumfilms/obasanjo-cover.webp',
  },
  {
    slug: 'seven-points-umaru-yaradua',
    title: 'SEVEN POINTS',
    ratingBadge: '7+',
    score: '8.5',
    year: '2007',
    meta: 'Docuseries',
    description:
      'A quiet scholar enters Aso Rock with a bold pact for rule of law, Niger Delta peace, and lasting national reform.',
    image: '/slumart-ui/slumfilms/yaradua-cover.webp',
  },
  {
    slug: 'new-dawn-goodluck-jonathan',
    title: 'NEW DAWN',
    ratingBadge: '7+',
    score: '8.3',
    year: '2010',
    meta: 'Special',
    description:
      'From the creeks of Bayelsa to the presidency — and the historic phone call that redefined peaceful democracy in West Africa.',
    image: '/slumart-ui/slumfilms/jonathan-cover.webp',
  },
  {
    slug: 'the-general-muhammadu-buhari',
    title: 'THE GENERAL',
    ratingBadge: '13+',
    score: '8.4',
    year: '2015',
    meta: 'Feature Film',
    description:
      'Discipline, austerity, and a decades-long quest for power — charting Muhammadu Buhari from 1983 through two terms in Abuja.',
    image: '/slumart-ui/slumfilms/buhari-cover.webp',
  },
];

const FALLBACK_POSTERS = [
  '/slumart-ui/slumfilms/azikiwe-poster.webp',
  '/slumart-ui/slumfilms/murtala-poster.webp',
  '/slumart-ui/slumfilms/obasanjo-poster.webp',
  '/slumart-ui/slumfilms/yaradua-poster.webp',
  '/slumart-ui/slumfilms/jonathan-poster.webp',
  '/slumart-ui/slumfilms/buhari-poster.webp',
];

const GENRE_CHIPS = [
  { id: 'action', label: 'Action', defaultHot: true },
  { id: 'adventure', label: 'Adventure', defaultHot: false },
  { id: 'anim', label: 'Anim', defaultHot: true },
  { id: 'biography', label: 'Biography', defaultHot: false },
  { id: 'crime', label: 'Crime', defaultHot: false },
  { id: 'comedy', label: 'Comedy', defaultHot: true },
  { id: 'documentary', label: 'Documentary', defaultHot: false },
  { id: 'drama', label: 'Drama', defaultHot: false },
];

const SECTION_TABS = [
  { id: 'trending', label: 'Trending Now' },
  { id: 'popular', label: 'Popular' },
  { id: 'original', label: 'SlumFilms Original' },
  { id: 'premiers', label: 'Premiers' },
  { id: 'recent', label: 'Recently Added' },
] as const;

const TOP_NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'series', label: 'TV Shows' },
  { id: 'movie', label: 'Movies' },
  { id: 'recent', label: 'Recently Added' },
  { id: 'mylist', label: 'My List' },
] as const;

const MY_LIST_STORAGE_KEY = 'slumfilms_my_list_v1';

function formatWideTitle(title: string): string {
  return title.toUpperCase();
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return 'Feature';
  const m = Math.round(sec / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h ${rem}m`;
}

function yearFromDate(dateStr: string | null): string {
  if (!dateStr) return '2026';
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime()) ? '2026' : String(d.getFullYear());
}

interface SlumFilmsClientProps {
  profile?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  } | null;
  initialIsEntitled?: boolean;
  verifiedReferrals?: number;
  initialType?: string;
  initialQuery?: string;
  welcome?: boolean;
}

export function SlumFilmsClient({
  profile = null,
  initialIsEntitled = false,
  initialType = '',
  initialQuery = '',
}: SlumFilmsClientProps) {
  const router = useRouter();

  const [activeNav, setActiveNav] = useState<'home' | 'series' | 'movie' | 'recent' | 'mylist'>(
    initialType === 'movie'
      ? 'movie'
      : initialType === 'series'
      ? 'series'
      : 'home'
  );
  const [activeSectionTab, setActiveSectionTab] = useState<(typeof SECTION_TABS)[number]['id']>('trending');
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery));
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [scrolled, setScrolled] = useState(false);

  const [heroIdx, setHeroIdx] = useState(0);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [continueWatching, setContinueWatching] = useState<MediaItem[]>([]);
  const [featured, setFeatured] = useState<MediaItem | null>(null);
  const [nextTask, setNextTask] = useState<NextTaskSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const [myList, setMyList] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [comingSoonTitle, setComingSoonTitle] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(MY_LIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setMyList(parsed.filter((x) => typeof x === 'string'));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleMyList(slug: string) {
    setMyList((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem(MY_LIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % DEFAULT_SPOTLIGHT_SLIDES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());

    const catalogPromise = fetch(`/api/slumfilms/catalog?${params.toString()}`, {
      cache: 'no-store',
    }).then((r) => r.json());

    const tasksPromise =
      profile && initialIsEntitled
        ? fetch('/api/dashboard/tasks', { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        : Promise.resolve(null);

    Promise.all([catalogPromise, tasksPromise])
      .then(([contentJson, taskJson]) => {
        if (!active) return;
        if (contentJson?.redirectTo && !contentJson?.ok) {
          window.location.assign(contentJson.redirectTo);
          return;
        }
        if (contentJson?.ok) {
          setFeatured(contentJson.featured || null);
          setContinueWatching(contentJson.continueWatching || []);
          setItems(contentJson.items || []);
        }
        if (taskJson?.ok && Array.isArray(taskJson.tasks)) {
          const open = taskJson.tasks.find(
            (t: { submission_status?: string; assignment_status?: string }) =>
              t.assignment_status !== 'COMPLETED' && t.submission_status !== 'APPROVED'
          );
          setNextTask(
            open
              ? {
                  id: open.id,
                  title: open.title,
                  priority: open.priority || 'normal',
                  deadline: open.deadline || null,
                  assignmentStatus: open.assignment_status || 'NEW',
                }
              : null
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchQuery, profile, initialIsEntitled]);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    fetch('/api/dashboard/notifications', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setUnreadNotifs(json.unreadCount ?? 0);
        setNotifications(json.notifications ?? []);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [profile]);

  async function markAllRead() {
    setUnreadNotifs(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await fetch('/api/dashboard/notifications', { method: 'PATCH' }).catch(() => undefined);
  }

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const heroSlide: SpotlightSlide = useMemo(() => {
    const dbIsNonShowcase = featured && !featured.id.startsWith('showcase-');
    if (dbIsNonShowcase && featured) {
      return {
        slug: featured.slug,
        title: formatWideTitle(featured.title),
        ratingBadge: featured.content_rating || '7+',
        score: '8.5',
        year: yearFromDate(featured.release_date),
        meta: formatDuration(featured.duration_seconds),
        description: featured.description || '',
        image:
          featured.thumbnail_url ||
          featured.poster_url ||
          '/slumart-ui/slumfilms/azikiwe-cover.webp',
      };
    }
    return DEFAULT_SPOTLIGHT_SLIDES[heroIdx]!;
  }, [featured, heroIdx]);

  const isHeroInList = myList.includes(heroSlide.slug);

  const visibleItems = useMemo(() => {
    let list = [...items];

    if (activeNav === 'mylist') {
      list = list.filter((m) => myList.includes(m.slug));
    } else if (activeNav === 'movie') {
      list = list.filter((m) => m.content_type === 'movie');
    } else if (activeNav === 'series') {
      list = list.filter((m) => m.content_type === 'series' || m.content_type === 'exclusive');
    } else if (activeNav === 'recent') {
      list.sort(
        (a, b) => new Date(b.release_date || 0).getTime() - new Date(a.release_date || 0).getTime()
      );
    }

    if (activeSectionTab === 'original') {
      const orig = list.filter(
        (m) =>
          m.featured ||
          m.content_type === 'exclusive' ||
          m.tags.some((t) => t.toLowerCase().includes('original'))
      );
      if (orig.length > 0) list = orig;
    } else if (activeSectionTab === 'premiers') {
      const prem = list.filter((m) => m.tags.some((t) => t.toLowerCase().includes('premier')));
      if (prem.length > 0) list = prem;
    } else if (activeSectionTab === 'recent') {
      list.sort(
        (a, b) => new Date(b.release_date || 0).getTime() - new Date(a.release_date || 0).getTime()
      );
    } else if (activeSectionTab === 'popular') {
      const pop = list.filter((m) => m.tags.some((t) => t.toLowerCase().includes('popular')));
      if (pop.length > 0) list = pop;
    }

    if (selectedGenre) {
      const g = selectedGenre.toLowerCase();
      list = list.filter(
        (m) =>
          m.tags.some((t) => t.toLowerCase().includes(g)) ||
          (m.category?.name || '').toLowerCase().includes(g) ||
          m.content_type.toLowerCase().includes(g) ||
          m.description.toLowerCase().includes(g)
      );
    }

    return list;
  }, [items, activeNav, activeSectionTab, selectedGenre, myList]);

  return (
    <div className="min-h-screen bg-[#111319] text-white overflow-x-hidden">
      {/* Top Overlay Navigation matching dark cinema reference */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled ? 'bg-[#090B10]/95 backdrop-blur-md border-b border-white/10' : 'bg-gradient-to-b from-[#040508]/95 via-[#040508]/60 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          {/* Left Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('home');
              setSelectedGenre('');
              setSearchQuery('');
            }}
            className="text-xl sm:text-2xl font-black tracking-tight text-[#E50914] shrink-0"
          >
            SLUMFILMS
          </button>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-9 text-sm font-medium">
            {TOP_NAV_ITEMS.map((nav) => {
              const active = activeNav === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(nav.id);
                    if (nav.id === 'home') setSelectedGenre('');
                  }}
                  className={`relative py-5 transition ${
                    active ? 'text-white font-semibold' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {nav.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#E50914]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {searchOpen ? (
              <div className="flex items-center rounded-full border border-white/25 bg-black/75 px-3 py-1">
                <svg className="h-4 w-4 text-white/65 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search films..."
                  className="ml-2 w-28 sm:w-44 bg-transparent text-xs text-white placeholder:text-white/50 outline-none"
                />
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                  className="ml-1 text-xs text-white/60 hover:text-white"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                aria-label="Search films"
                onClick={() => setSearchOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            )}

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setMenuOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-white/85 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 22a2.5 2.5 0 002.45-2h-4.9A2.5 2.5 0 0012 22zm6.36-6V11c0-3.27-2.2-6.02-5.36-6.77V3.5a1 1 0 10-2 0v.73C7.84 4.98 5.64 7.73 5.64 11v5L4 17.64V18.5h16v-.86L18.36 16z" />
                </svg>
                {unreadNotifs > 0 && (
                  <span className="absolute right-1 top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#E50914] px-1 text-[9px] font-bold text-white">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-white/15 bg-[#12151E] p-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-bold text-[#F5A000]">Notifications</span>
                    {unreadNotifs > 0 && (
                      <button type="button" onClick={markAllRead} className="text-[11px] text-white/70 hover:text-white">
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="mt-2 max-h-56 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-3 text-center text-xs text-white/55">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="rounded-lg bg-white/5 p-2.5 text-xs">
                          <p className="font-semibold text-white">{n.title}</p>
                          <p className="mt-0.5 text-[11px] text-white/65">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Avatar Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-label="Account menu"
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5A000] text-xs font-black text-[#111111] ring-2 ring-white/25 hover:ring-white/60"
              >
                {(profile?.fullName || 'M').slice(0, 1).toUpperCase()}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-white/15 bg-[#12151E] p-2.5 text-xs shadow-2xl">
                  {profile && (
                    <div className="border-b border-white/10 px-2 pb-2 mb-1.5">
                      <p className="truncate font-bold text-white">{profile.fullName}</p>
                      <p className="truncate text-[11px] text-white/55">{profile.email}</p>
                    </div>
                  )}
                  <Link href="/slumfilms/tasks" onClick={() => setMenuOpen(false)} className="block rounded-lg px-2.5 py-2 hover:bg-white/10">
                    Task Centre
                  </Link>
                  <Link href="/referral" onClick={() => setMenuOpen(false)} className="block rounded-lg px-2.5 py-2 hover:bg-white/10">
                    Referral Status
                  </Link>
                  <Link href="/" onClick={() => setMenuOpen(false)} className="block rounded-lg px-2.5 py-2 hover:bg-white/10">
                    Slum Art Home
                  </Link>
                  {profile?.role === 'admin' && (
                    <Link href="/admin" onClick={() => setMenuOpen(false)} className="block rounded-lg px-2.5 py-2 font-bold text-[#F5A000] hover:bg-white/10">
                      Admin Console
                    </Link>
                  )}
                  <button type="button" onClick={signOut} className="mt-1 block w-full rounded-lg px-2.5 py-2 text-left text-red-400 hover:bg-white/10">
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* FULL-BLEED DARK CINEMA HERO WITH GLIDING NIGERIAN PRESIDENT COVER */}
      <section className="relative h-[560px] sm:h-[620px] lg:h-[680px] w-full overflow-hidden bg-[#040508]">
        <img
          key={heroSlide.image}
          src={heroSlide.image}
          alt={heroSlide.title}
          className="slumfilms-cover-glide absolute inset-0 h-full w-full object-cover object-top md:object-right transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040508]/95 via-[#040508]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111319] via-transparent to-[#040508]/45" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-center px-5 pt-16 sm:px-8 lg:px-12">
          <div className="max-w-lg">
            {/* Rating Pill */}
            <span className="inline-flex items-center rounded bg-[#F5A000] px-2 py-0.5 text-[11px] font-extrabold text-[#111111]">
              {heroSlide.ratingBadge}
            </span>

            {/* Score • Year • Season */}
            <div className="mt-3.5 flex items-center gap-2.5 text-xs sm:text-sm font-medium text-white/85">
              <span className="text-[#E50914]">★</span>
              <span className="font-bold text-white">{heroSlide.score}</span>
              <span className="text-white/40">•</span>
              <span>{heroSlide.year}</span>
              <span className="text-white/40">•</span>
              <span>{heroSlide.meta}</span>
            </div>

            {/* Wide Cinema Title */}
            <h1 className="mt-3 text-3xl sm:text-5xl font-medium uppercase leading-tight tracking-[0.22em] text-white drop-shadow-lg">
              {heroSlide.title}
            </h1>

            {/* Description */}
            <p className="mt-4 max-w-md text-xs sm:text-sm leading-relaxed text-white/80">
              {heroSlide.description}
            </p>

            {/* Primary Red WATCH + Dark ADD TO LIST */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => setComingSoonTitle(heroSlide.title)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#E50914] px-7 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[0_8px_24px_rgba(229,9,20,0.45)] transition hover:bg-[#C70812]"
              >
                <span>▶</span>
                <span>Watch</span>
              </button>

              <button
                type="button"
                onClick={() => toggleMyList(heroSlide.slug)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/25 bg-[#1D202A]/85 px-6 text-xs font-bold uppercase tracking-[0.06em] text-white backdrop-blur transition hover:border-white/60 hover:bg-[#282C3A]"
              >
                <span>{isHeroInList ? '✓' : '⊕'}</span>
                <span>{isHeroInList ? 'In My List' : 'Add to List'}</span>
              </button>
            </div>
          </div>

          {/* Subtle Gliding Slide Selector */}
          {(!featured || featured.id.startsWith('showcase-')) && (
            <div className="mt-8 flex items-center gap-2">
              {DEFAULT_SPOTLIGHT_SLIDES.map((s, idx) => (
                <button
                  key={s.slug}
                  type="button"
                  aria-label={`Spotlight ${s.title}`}
                  onClick={() => setHeroIdx(idx)}
                  className={`h-1 rounded-full transition-all ${
                    idx === heroIdx ? 'w-8 bg-[#E50914]' : 'w-3 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION TAB STRIP (Trending Now / Popular / SlumFilms Original / Premiers / Recently Added) */}
      <div className="border-b border-white/10 bg-[#111319]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 overflow-x-auto px-5 sm:px-8 lg:px-12 no-scrollbar">
          {SECTION_TABS.map((tab) => {
            const active = activeSectionTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSectionTab(tab.id)}
                className={`relative whitespace-nowrap py-4 text-xs sm:text-sm font-medium transition ${
                  active ? 'text-white font-semibold' : 'text-white/55 hover:text-white'
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#E50914]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* GENRE PILLS + POSTER GRID */}
      <main className="mx-auto max-w-[1440px] space-y-8 px-5 py-7 sm:px-8 lg:px-12">
        {/* Alternating Red / Dark Genre Filter Pills matching reference */}
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2.5 sm:gap-3">
          {GENRE_CHIPS.map((chip) => {
            const active = selectedGenre === chip.id;
            const highlightRed = selectedGenre ? active : chip.defaultHot;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setSelectedGenre((prev) => (prev === chip.id ? '' : chip.id))}
                className={`min-w-[96px] rounded-full px-5 py-2 text-xs font-semibold transition ${
                  highlightRed
                    ? 'bg-[#E50914] text-white shadow-[0_6px_18px_rgba(229,9,20,0.3)] hover:bg-[#C70812]'
                    : 'bg-[#1D202A] text-white/80 hover:bg-[#2A2E3C] hover:text-white'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Optional Next Task Bar for Active Members */}
        {nextTask && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F5A000]/30 bg-[#171A23] px-5 py-3.5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5A000]">Active Task</p>
              <p className="text-sm font-semibold text-white">{nextTask.title}</p>
            </div>
            <Link
              href="/slumfilms/tasks"
              className="rounded-full bg-[#F5A000] px-4 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#E09200]"
            >
              Open Task →
            </Link>
          </div>
        )}

        {/* Continue Watching Rail (only if member has watched something) */}
        {continueWatching.length > 0 && activeNav === 'home' && !selectedGenre && !searchQuery && (
          <section>
            <h2 className="mb-3.5 text-sm font-bold uppercase tracking-wider text-white/85">
              Continue Watching
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {continueWatching.map((item, idx) => {
                const cover =
                  item.poster_url || item.thumbnail_url || FALLBACK_POSTERS[idx % FALLBACK_POSTERS.length]!;
                const pct =
                  item.watchProgress && item.duration_seconds > 0
                    ? Math.min(100, Math.round((item.watchProgress.progressSeconds / item.duration_seconds) * 100))
                    : 15;
                return (
                  <Link
                    key={item.id}
                    href={`/slumfilms/content/${item.slug}`}
                    className="group relative aspect-[2/3] overflow-hidden rounded-lg bg-[#1A1D26] ring-1 ring-white/10 transition hover:scale-[1.03] hover:ring-[#E50914]"
                  >
                    <img src={cover} alt={item.title} className="h-full w-full object-cover object-top" />
                    <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/20">
                      <div className="h-full bg-[#E50914]" style={{ width: `${Math.max(pct, 8)}%` }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Main Netflix-Style Vertical Poster Grid */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="aspect-[2/3] animate-pulse rounded-lg bg-[#1A1D26]" />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#171A23] p-10 text-center">
            <p className="text-sm font-semibold text-white">
              {activeNav === 'mylist'
                ? 'Your list is empty. Click "Add to List" on any film to save it here.'
                : 'No titles match the current filter.'}
            </p>
            {(selectedGenre || searchQuery || activeNav !== 'home') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedGenre('');
                  setSearchQuery('');
                  setActiveNav('home');
                }}
                className="mt-4 rounded-full bg-[#E50914] px-5 py-2 text-xs font-bold text-white"
              >
                Show All Films
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {visibleItems.map((item, idx) => {
              const cover =
                item.poster_url || item.thumbnail_url || FALLBACK_POSTERS[idx % FALLBACK_POSTERS.length]!;
              return item.id.startsWith('showcase-') ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setComingSoonTitle(item.title)}
                  className="group relative aspect-[2/3] w-full text-left overflow-hidden rounded-lg bg-[#1A1D26] ring-1 ring-white/10 transition duration-200 hover:-translate-y-1 hover:ring-[#E50914] hover:shadow-[0_14px_30px_rgba(0,0,0,0.6)]"
                >
                  <img
                    src={cover}
                    alt={item.title}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <p className="truncate text-xs font-bold text-white">{item.title}</p>
                    <p className="truncate text-[10px] text-white/70">
                      {item.content_rating || 'PG'} • {yearFromDate(item.release_date)}
                    </p>
                  </div>
                </button>
              ) : (
                <Link
                  key={item.id}
                  href={`/slumfilms/content/${item.slug}`}
                  className="group relative aspect-[2/3] overflow-hidden rounded-lg bg-[#1A1D26] ring-1 ring-white/10 transition duration-200 hover:-translate-y-1 hover:ring-[#E50914] hover:shadow-[0_14px_30px_rgba(0,0,0,0.6)]"
                >
                  <img
                    src={cover}
                    alt={item.title}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <p className="truncate text-xs font-bold text-white">{item.title}</p>
                    <p className="truncate text-[10px] text-white/70">
                      {item.content_rating || 'PG'} • {yearFromDate(item.release_date)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Dark Cinema "Coming Soon" Popup */}
      {comingSoonTitle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
          onClick={() => setComingSoonTitle(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#12151E] p-7 text-center text-white shadow-2xl"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E50914]/20 border border-[#E50914]/50 text-xl font-black text-[#E50914]">
              ▶
            </div>
            <h2
              id="coming-soon-title"
              className="mt-4 text-2xl font-extrabold tracking-tight text-white"
            >
              Coming Soon
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              <strong className="text-white">{comingSoonTitle}</strong> is currently in production and will premiere on SlumFilms soon.
            </p>
            <button
              type="button"
              onClick={() => setComingSoonTitle(null)}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#E50914] px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white transition hover:bg-[#C70812]"
            >
              Okay, Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
