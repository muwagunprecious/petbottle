'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import type { MediaItem } from './SlumFilmsClient';

interface SlumFilmPlayerClientProps {
  profile?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  } | null;
  isEntitled?: boolean;
  item: MediaItem;
  initialProgressSeconds?: number;
  related: MediaItem[];
}

export function SlumFilmPlayerClient({
  profile = null,
  isEntitled = false,
  item,
  initialProgressSeconds = 0,
  related,
}: SlumFilmPlayerClientProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef<number>(initialProgressSeconds);

  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [previewMaxSeconds, setPreviewMaxSeconds] = useState<number>(30);
  const [previewElapsed, setPreviewElapsed] = useState<number>(0);
  const [loadingStream, setLoadingStream] = useState(true);
  const [streamError, setStreamError] = useState('');
  const [resumeApplied, setResumeApplied] = useState(false);
  const [previewGateOpen, setPreviewGateOpen] = useState(false);

  async function requestStream(autoPlay = false) {
    setStreamError('');
    setLoadingStream(true);
    try {
      const res = await fetch(`/api/slumfilms/preview/${item.slug}`, {
        method: 'POST',
      });
      const json = await res.json().catch(() => null);
      if ((res.status === 401 || res.status === 403) && json?.redirectTo) {
        window.location.assign(json.redirectTo);
        return;
      }
      if (!res.ok || !json?.playbackUrl) {
        setStreamError(json?.error || 'Could not start video playback.');
        return;
      }
      setPlaybackUrl(json.playbackUrl);
      if (typeof json.previewMaxSeconds === 'number' && json.previewMaxSeconds > 0) {
        setPreviewMaxSeconds(json.previewMaxSeconds);
      }
      if (autoPlay) {
        requestAnimationFrame(() => {
          videoRef.current?.play().catch(() => undefined);
        });
      }
    } catch {
      setStreamError('Network error while loading stream.');
    } finally {
      setLoadingStream(false);
    }
  }

  useEffect(() => {
    void requestStream(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.slug]);

  async function saveProgress(seconds: number, completed = false, force = false) {
    if (!isEntitled || !profile || !item.id || item.id.startsWith('showcase-')) return;
    const rounded = Math.max(0, Math.floor(seconds));
    if (!completed && !force && Math.abs(rounded - lastSavedRef.current) < 5) return;
    lastSavedRef.current = rounded;
    await fetch('/api/dashboard/watch-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contentId: item.id,
        progressSeconds: rounded,
        completed,
      }),
    }).catch(() => undefined);
  }

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !playbackUrl || resumeApplied || !isEntitled) return;
    const onLoadedMeta = () => {
      if (initialProgressSeconds > 5 && v.duration > initialProgressSeconds + 5) {
        v.currentTime = initialProgressSeconds;
      }
      setResumeApplied(true);
    };
    v.addEventListener('loadedmetadata', onLoadedMeta);
    return () => v.removeEventListener('loadedmetadata', onLoadedMeta);
  }, [playbackUrl, initialProgressSeconds, resumeApplied, isEntitled]);

  function handleTimeUpdate(el: HTMLVideoElement) {
    const t = el.currentTime || 0;
    if (!isEntitled) {
      setPreviewElapsed(Math.min(previewMaxSeconds, Math.floor(t)));
      if (t >= previewMaxSeconds) {
        el.pause();
        el.currentTime = previewMaxSeconds;
        setPreviewGateOpen(true);
        return;
      }
    } else {
      void saveProgress(t, false);
    }
  }

  function handleSeeking(el: HTMLVideoElement) {
    if (!isEntitled && (el.currentTime || 0) >= previewMaxSeconds) {
      el.pause();
      el.currentTime = previewMaxSeconds;
      setPreviewElapsed(previewMaxSeconds);
      setPreviewGateOpen(true);
    }
  }

  function replayPreview() {
    setPreviewGateOpen(false);
    setPreviewElapsed(0);
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => undefined);
    }
  }

  const cover = item.poster_url || item.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg';

  return (
    <DashboardShell theme="studio" profile={profile}>
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/slumfilms"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5A000] hover:underline"
          >
            ← Back to SlumFilms Library
          </Link>

          {!isEntitled && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5A000]/40 bg-[#171207] px-3.5 py-1 text-xs font-bold text-[#F5A000]">
              <span>30s Free Preview</span>
              <span className="text-white/60">·</span>
              <span className="tabular-nums text-white">
                {previewElapsed}s / {previewMaxSeconds}s
              </span>
            </div>
          )}
        </div>

        {/* Dark Cinema Player Frame */}
        <div className="relative mt-4 overflow-hidden rounded-xl border border-white/15 bg-black">
          {playbackUrl ? (
            <video
              ref={videoRef}
              src={playbackUrl}
              poster={cover}
              controls
              playsInline
              controlsList="nodownload"
              onContextMenu={(e) => e.preventDefault()}
              onTimeUpdate={(e) => handleTimeUpdate(e.currentTarget)}
              onSeeking={(e) => handleSeeking(e.currentTarget)}
              onPause={(e) => {
                if (isEntitled) void saveProgress(e.currentTarget.currentTime, false, true);
              }}
              onEnded={(e) => {
                if (!isEntitled) {
                  setPreviewGateOpen(true);
                } else {
                  void saveProgress(e.currentTarget.duration || e.currentTarget.currentTime, true, true);
                }
              }}
              onError={() => setStreamError('Playback interrupted. Click retry to refresh your stream.')}
              className="aspect-video w-full bg-black"
            />
          ) : (
            <div className="relative aspect-video w-full overflow-hidden">
              <img src={cover} alt={item.title} className="h-full w-full object-cover opacity-60" />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-6 text-center">
                <button
                  type="button"
                  onClick={() => requestStream(true)}
                  disabled={loadingStream}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#E50914] px-8 text-sm font-bold text-white transition hover:bg-[#C70812] disabled:opacity-60"
                >
                  {loadingStream
                    ? 'Loading Stream...'
                    : isEntitled
                    ? '▶ Watch Now'
                    : '▶ Watch 30s Preview'}
                </button>
                {streamError && (
                  <p className="mt-4 rounded-lg border border-red-400/30 bg-red-950/90 px-4 py-2 text-xs text-red-200">
                    {streamError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 30-Second Preview End Popup Overlay */}
          {previewGateOpen && !isEntitled && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="preview-gate-heading"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            >
              <div className="w-full max-w-md rounded-2xl border border-[#F5A000]/45 bg-[#0E0E0E] p-6 sm:p-8 text-white shadow-2xl">
                <span className="inline-flex items-center rounded-full bg-[#F5A000] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#111111]">
                  Preview Ended · 0:30
                </span>

                <h2 id="preview-gate-heading" className="mt-4 text-2xl font-extrabold tracking-tight text-white">
                  Be Part of the Movement
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  Your 30-second preview is complete. Join Slum Art Foundation to watch full-length documentaries,
                  youth stories, and help build 36 PET-bottle schools across Nigeria.
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    href="/guiness-world-record"
                    className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Be Part of the Movement →
                  </Link>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={replayPreview}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-full border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      ↺ Replay 30s
                    </button>
                    <Link
                      href={profile ? '/referral' : '/login'}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-full border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      {profile ? 'Referral Progress' : 'Member Sign In'}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Details & Related */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#F5A000]">
              <span>{item.category?.name || item.content_type}</span>
              <span>•</span>
              <span>{item.content_rating}</span>
              {item.duration_seconds > 0 && (
                <>
                  <span>•</span>
                  <span>{Math.round(item.duration_seconds / 60)} min</span>
                </>
              )}
              {item.release_date && (
                <>
                  <span>•</span>
                  <span>{new Date(item.release_date).getFullYear()}</span>
                </>
              )}
            </div>

            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-white">
              {item.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/80">
              {item.description}
            </p>

            {!isEntitled && (
              <div className="mt-6 rounded-xl border border-[#F5A000]/30 bg-[#141006] p-5">
                <p className="text-sm font-bold text-[#F5A000]">Unlock Full Streaming Access</p>
                <p className="mt-1 text-xs leading-relaxed text-white/75">
                  Donate ₦1,000/month and invite 3 friends to unlock the complete film library and member Task Centre.
                </p>
                <Link
                  href="/guiness-world-record"
                  className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#F5A000] px-5 text-xs font-bold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Be Part of the Movement →
                </Link>
              </div>
            )}

            {Array.isArray(item.tags) && item.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-[#121212] px-3 py-1 text-xs text-white/75"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-xl border border-white/15 bg-[#0D0D0D] p-6 lg:col-span-4">
            <h2 className="text-sm font-bold text-[#F5A000]">More from SlumFilms</h2>
            <div className="mt-4 space-y-3">
              {related.length === 0 ? (
                <p className="text-xs text-white/60">More releases coming soon.</p>
              ) : (
                related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/slumfilms/content/${rel.slug}`}
                    className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#141414] p-2.5 transition hover:border-[#E50914]"
                  >
                    <img
                      src={rel.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                      alt={rel.title}
                      className="h-14 w-20 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{rel.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#F5A000]">{rel.content_type}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </DashboardShell>
  );
}
