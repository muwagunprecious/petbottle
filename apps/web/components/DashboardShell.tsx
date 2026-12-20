'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export interface NotificationItem {
  id: string;
  notification_type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface DashboardShellProps {
  profile: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  activeType?: string;
  theme?: 'dark' | 'studio';
  children: React.ReactNode;
}

export function DashboardShell({
  profile,
  searchQuery = '',
  onSearchChange,
  activeType = '',
  theme = 'dark',
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [taskBadgeCount, setTaskBadgeCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch('/api/dashboard/notifications', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (!active) return;
        setUnreadNotifs(json.unreadCount ?? 0);
        setTaskBadgeCount(json.taskBadgeCount ?? 0);
        setNotifications(json.notifications ?? []);
      } catch {
        // ignore
      }
    }
    load();
    const timer = setInterval(load, 25000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [pathname]);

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

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(localSearch);
    } else {
      router.push(`/dashboard?q=${encodeURIComponent(localSearch.trim())}`);
    }
  }

  const sidebarLinks = [
    { href: '/dashboard', label: 'Home', type: '', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { href: '/dashboard?type=movie', label: 'Movies', type: 'movie', icon: 'M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z' },
    { href: '/dashboard?type=series', label: 'Series', type: 'series', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { href: '/dashboard?type=documentary', label: 'Documentaries', type: 'documentary', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z' },
    { href: '/dashboard?type=exclusive', label: 'Exclusive', type: 'exclusive', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' },
    { href: '/dashboard?type=education', label: 'Education', type: 'education', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  ];

  // Showrunner Studio editorial UI for the movie dashboard routes (/dashboard & /dashboard/content/[slug])
  if (theme === 'studio') {
    return (
      <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#111111] [font-family:'Inter','Helvetica_Neue',Arial,sans-serif]">
        <header className="sticky top-0 z-40 border-b border-[#E7DFD0] bg-[#FCFBF7]/95 backdrop-blur">
          <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-6">
            <div className="flex items-center gap-8">
              <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E7C86E]" />
                <span className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-xl font-semibold tracking-[-0.02em] text-[#111111]">
                  SlumFilms
                </span>
              </Link>

              <nav className="hidden lg:flex items-center gap-6 text-[13px] font-semibold tracking-[0.03em] text-[#5B4F40]">
                {sidebarLinks.slice(0, 5).map((item) => {
                  const isActive = pathname === '/dashboard' && activeType === item.type;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`transition-colors hover:text-[#111111] ${
                        isActive ? 'text-[#111111] underline decoration-[#E7C86E] decoration-2 underline-offset-8' : ''
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <form onSubmit={handleSearchSubmit} className="hidden md:block">
                <div className="relative">
                  <svg
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7D6E58]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="search"
                    value={localSearch}
                    onChange={(e) => {
                      setLocalSearch(e.target.value);
                      if (onSearchChange) onSearchChange(e.target.value);
                    }}
                    placeholder="Search films..."
                    aria-label="Search streaming content"
                    className="w-48 lg:w-56 rounded-full border border-[#CEC3AE] bg-white py-1.5 pl-8 pr-4 text-xs text-[#111111] placeholder:text-[#7D6E58] outline-none transition focus:border-[#8B7D66]"
                  />
                </div>
              </form>

              {/* Notifications bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setMenuOpen(false);
                  }}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD0] bg-white text-[#111111] transition hover:border-[#8B7D66]"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  {unreadNotifs > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E7C86E] px-1 text-[10px] font-bold text-[#111111]">
                      {unreadNotifs}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-[12px] border border-[#E7DFD0] bg-white p-4 shadow-[0_10px_30px_rgba(17,17,17,0.08)]">
                    <div className="flex items-center justify-between border-b border-[#E7DFD0] pb-2.5">
                      <span className="text-xs font-semibold text-[#111111]">Notifications</span>
                      {unreadNotifs > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-xs text-[#8B7D66] underline hover:text-[#111111]"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#5B4F40]">No notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`rounded-[8px] p-2.5 text-xs ${
                              n.is_read
                                ? 'bg-[#FCFBF7] text-[#5B4F40]'
                                : 'border border-[#E7C86E] bg-[#F5F1E8] text-[#111111]'
                            }`}
                          >
                            <p className="font-semibold">{n.title}</p>
                            {n.message && <p className="mt-0.5 text-[11px] opacity-85">{n.message}</p>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Single dedicated Task Centre icon */}
              <Link
                href="/dashboard/tasks"
                aria-label="Open Task Centre"
                title="Task Centre"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD0] bg-white text-[#111111] transition hover:border-[#8B7D66]"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
                {taskBadgeCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E7C86E] px-1 text-[10px] font-bold text-[#111111]">
                    {taskBadgeCount}
                  </span>
                )}
              </Link>

              {/* Profile menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-full border border-[#E7DFD0] bg-white py-1 pl-1.5 pr-3 text-left text-xs text-[#111111] transition hover:border-[#8B7D66]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E7C86E] font-semibold text-[#111111]">
                    {profile.fullName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden sm:block leading-tight">
                    <span className="block max-w-[110px] truncate font-semibold text-[#111111]">
                      {profile.fullName}
                    </span>
                    <span className="block text-[10px] text-[#5B4F40]">Member</span>
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-[12px] border border-[#E7DFD0] bg-white p-3 text-xs shadow-[0_10px_30px_rgba(17,17,17,0.08)]">
                    <div className="border-b border-[#E7DFD0] pb-2.5">
                      <p className="font-semibold text-[#111111] truncate">{profile.fullName}</p>
                      <p className="text-[#5B4F40] truncate">{profile.email}</p>
                    </div>
                    <div className="mt-2 flex flex-col gap-1">
                      <Link
                        href="/referral"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-[8px] px-3 py-2 text-[#111111] hover:bg-[#F5F1E8]"
                      >
                        Referral Status
                      </Link>
                      <Link
                        href="/"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-[8px] px-3 py-2 text-[#111111] hover:bg-[#F5F1E8]"
                      >
                        Slum Art Home
                      </Link>
                      {profile.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="rounded-[8px] px-3 py-2 font-semibold text-[#8B7D66] hover:bg-[#F5F1E8]"
                        >
                          Administrator Console
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={signOut}
                        className="rounded-[8px] px-3 py-2 text-left text-[#B42318] hover:bg-[#F5F1E8]"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#0A0A0A] text-white">
      {/* Slim Left Sidebar Navigation (inspired by reference, adapted to Black/Yellow) */}
      <aside className="hidden lg:flex w-16 shrink-0 flex-col items-center justify-between border-r border-white/10 bg-[#0F0F0F] py-4 sticky top-0 h-screen">
        <div className="flex flex-col items-center gap-6">
          <Link
            href="/dashboard"
            aria-label="Slum Art Member Cinema"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5A000] text-base font-black text-[#111111] transition hover:bg-[#E09200]"
          >
            S
          </Link>

          <nav className="flex flex-col items-center gap-2">
            {sidebarLinks.map((item) => {
              const isActive = pathname === '/dashboard' && activeType === item.type;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                    isActive
                      ? 'bg-[#F5A000]/15 text-[#F5A000] border border-[#F5A000]/40'
                      : 'text-white/55 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                  </svg>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-2">
          {profile.role === 'admin' && (
            <Link
              href="/admin"
              title="Admin Console"
              aria-label="Admin Console"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[#F5A000]/80 hover:bg-white/5 hover:text-[#F5A000]"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </Link>
          )}
          <button
            type="button"
            onClick={signOut}
            title="Sign Out"
            aria-label="Sign Out"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/50 hover:bg-white/5 hover:text-red-400"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0F0F0F]/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5A000] text-sm font-black text-[#111111]"
              >
                S
              </Link>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.04em] text-white/80">
                <span className="h-2 w-2 rounded-full bg-[#F5A000]" />
                Member Space
              </span>
            </div>

            <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md items-center">
              <div className="relative w-full">
                <svg
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  value={localSearch}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  placeholder="Search content..."
                  aria-label="Search streaming content"
                  className="w-full rounded-full border border-white/15 bg-[#171717] py-2 pl-10 pr-4 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#F5A000]"
                />
              </div>
            </form>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Notifications bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setMenuOpen(false);
                  }}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#171717] text-white/85 transition hover:border-[#F5A000] hover:text-[#F5A000]"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  {unreadNotifs > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F5A000] px-1 text-[10px] font-bold text-[#111111]">
                      {unreadNotifs}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/15 bg-[#171717] p-4 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                      <span className="text-xs font-semibold text-[#F5A000]">Notifications</span>
                      {unreadNotifs > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-xs text-white/75 hover:text-[#F5A000]"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-white/60">No notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`rounded-xl p-2.5 text-xs ${
                              n.is_read ? 'bg-[#111111] text-white/70' : 'border border-[#F5A000]/40 bg-[#111111] text-white'
                            }`}
                          >
                            <p className="font-semibold">{n.title}</p>
                            {n.message && <p className="mt-0.5 text-[11px] opacity-80">{n.message}</p>}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Single dedicated Task Centre icon */}
              <Link
                href="/dashboard/tasks"
                aria-label="Open Task Centre"
                title="Task Centre"
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  pathname.startsWith('/dashboard/tasks')
                    ? 'border-[#F5A000] bg-[#F5A000] text-[#111111]'
                    : 'border-white/15 bg-[#171717] text-white/85 hover:border-[#F5A000] hover:text-[#F5A000]'
                }`}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
                {taskBadgeCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F5A000] px-1 text-[10px] font-bold text-[#111111]">
                    {taskBadgeCount}
                  </span>
                )}
              </Link>

              {/* User Profile */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#171717] py-1 pl-1.5 pr-3 text-left text-xs text-white transition hover:border-[#F5A000]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5A000] font-bold text-[#111111]">
                    {profile.fullName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden sm:block leading-tight">
                    <span className="block max-w-[110px] truncate font-semibold text-white">
                      {profile.fullName}
                    </span>
                    <span className="block text-[10px] text-white/55">Member</span>
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#171717] p-3 text-xs shadow-2xl">
                    <div className="border-b border-white/10 pb-2.5">
                      <p className="font-semibold text-white truncate">{profile.fullName}</p>
                      <p className="text-white/60 truncate">{profile.email}</p>
                    </div>
                    <div className="mt-2 flex flex-col gap-1">
                      <Link
                        href="/referral"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-lg px-3 py-2 hover:bg-[#111111]"
                      >
                        Referral Status
                      </Link>
                      {profile.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="rounded-lg px-3 py-2 font-semibold text-[#F5A000] hover:bg-[#111111]"
                        >
                          Administrator Console
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={signOut}
                        className="rounded-lg px-3 py-2 text-left text-red-400 hover:bg-[#111111]"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
