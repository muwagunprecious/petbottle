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
  children: React.ReactNode;
}

export function DashboardShell({
  profile,
  searchQuery = '',
  onSearchChange,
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

  const navItems = [
    { href: '/dashboard', label: 'Home' },
    { href: '/dashboard?type=movie', label: 'Movies' },
    { href: '/dashboard?type=series', label: 'Series' },
    { href: '/dashboard?type=documentary', label: 'Documentaries' },
    { href: '/dashboard?type=exclusive', label: 'Exclusive Content' },
  ];

  return (
    <div className="min-h-screen bg-[#092C2F] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#103F42]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#09C9AC] font-display text-base font-bold text-[#092C2F]">
                SA
              </div>
              <div className="hidden sm:block leading-tight">
                <span className="block font-display text-sm font-bold text-white">
                  Slum Art+
                </span>
                <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-[#39E3C5]">
                  Member Cinema
                </span>
              </div>
            </Link>

            <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-white/80">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition-colors hover:text-[#39E3C5]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center">
              <input
                type="search"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  if (onSearchChange) onSearchChange(e.target.value);
                }}
                placeholder="Search films, docs, topics..."
                aria-label="Search streaming content"
                className="w-48 lg:w-64 rounded-full border border-white/15 bg-[#092C2F] px-4 py-1.5 text-xs text-white placeholder:text-white/45 outline-none focus:border-[#09C9AC]"
              />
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
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#092C2F] text-white/85 transition hover:border-[#09C9AC] hover:text-[#39E3C5]"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                {unreadNotifs > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#09C9AC] px-1 text-[10px] font-bold text-[#092C2F]">
                    {unreadNotifs}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/15 bg-[#103F42] p-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="font-mono text-xs uppercase text-[#39E3C5]">Notifications</span>
                    {unreadNotifs > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] font-semibold text-white/75 hover:text-[#39E3C5]"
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
                            n.is_read ? 'bg-[#092C2F]/50 text-white/70' : 'bg-[#09C9AC]/15 text-white'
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
                  ? 'border-[#09C9AC] bg-[#09C9AC] text-[#092C2F]'
                  : 'border-white/15 bg-[#092C2F] text-white/85 hover:border-[#09C9AC] hover:text-[#39E3C5]'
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
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#39E3C5] px-1 text-[10px] font-bold text-[#092C2F]">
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
                className="flex items-center gap-2 rounded-full border border-white/15 bg-[#092C2F] py-1 pl-1.5 pr-3 text-xs font-semibold text-white transition hover:border-[#09C9AC]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#09C9AC] font-bold text-[#092C2F]">
                  {profile.fullName.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[120px] truncate">{profile.fullName}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#103F42] p-3 shadow-2xl text-xs">
                  <div className="border-b border-white/10 pb-2.5">
                    <p className="font-bold text-white truncate">{profile.fullName}</p>
                    <p className="text-white/60 truncate">{profile.email}</p>
                  </div>
                  <div className="mt-2 flex flex-col gap-1">
                    <Link
                      href="/referral"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-2 hover:bg-[#092C2F]"
                    >
                      Referral Status
                    </Link>
                    {profile.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-lg px-3 py-2 font-semibold text-[#39E3C5] hover:bg-[#092C2F]"
                      >
                        Administrator Console
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={signOut}
                      className="rounded-lg px-3 py-2 text-left text-red-300 hover:bg-[#092C2F]"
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

      <main>{children}</main>
    </div>
  );
}
