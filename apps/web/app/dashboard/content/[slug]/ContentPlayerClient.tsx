'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import type { MediaItem } from '../../DashboardClient';

interface ContentPlayerClientProps {
  profile: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
  item: MediaItem;
  initialProgressSeconds: number;
  related: MediaItem[];
}

export function ContentPlayerClient({
  profile,
  item,
  initialProgressSeconds,
  related,
}: ContentPlayerClientProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef<number>(initialProgressSeconds);

  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [loadingStream, setLoadingStream] = useState(false);
  const [streamError, setStreamError] = useState('');
  const [resumeApplied, setResumeApplied] = useState(false);

  async function requestStream() {
    setStreamError('');
    setLoadingStream(true);
    try {
      const res = await fetch(`/api/dashboard/content/${item.slug}/playback`, {
        method: 'POST',
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.playbackUrl) {
        setStreamError(json?.error || 'Could not start video playback.');
        return;
      }
      setPlaybackUrl(json.playbackUrl);
    } catch {
      setStreamError('Network error while authorizing secure stream.');
    } finally {
      setLoadingStream(false);
    }
  }

  async function saveProgress(seconds: number, completed = false) {
    const rounded = Math.max(0, Math.floor(seconds));
    if (!completed && Math.abs(rounded - lastSavedRef.current) < 5) return;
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
    if (!v || !playbackUrl || resumeApplied) return;
    const onLoadedMeta = () => {
      if (initialProgressSeconds > 5 && v.duration > initialProgressSeconds + 5) {
        v.currentTime = initialProgressSeconds;
      }
      setResumeApplied(true);
    };
    v.addEventListener('loadedmetadata', onLoadedMeta);
    return () => v.removeEventListener('loadedmetadata', onLoadedMeta);
  }, [playbackUrl, initialProgressSeconds, resumeApplied]);

  const cover = item.poster_url || item.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg';

  return (
    <DashboardShell profile={profile}>
      <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#39E3C5] hover:underline"
        >
          ← Back to Library
        </Link>

        {/* Player Frame */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
          {playbackUrl ? (
            <video
              ref={videoRef}
              src={playbackUrl}
              controls
              playsInline
              controlsList="nodownload"
              onContextMenu={(e) => e.preventDefault()}
              onTimeUpdate={(e) => saveProgress(e.currentTarget.currentTime, false)}
              onEnded={(e) => saveProgress(e.currentTarget.duration || e.currentTarget.currentTime, true)}
              onError={() => setStreamError('Playback interrupted. Click retry to refresh your signed stream URL.')}
              className="aspect-video w-full bg-black"
            />
          ) : (
            <div className="relative aspect-video w-full overflow-hidden">
              <img src={cover} alt={item.title} className="h-full w-full object-cover opacity-60" />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#092C2F]/60 p-6 text-center">
                <button
                  type="button"
                  onClick={requestStream}
                  disabled={loadingStream}
                  className="rounded-full bg-[#09C9AC] px-8 py-4 text-base font-bold text-[#092C2F] shadow-xl transition hover:bg-[#39E3C5] disabled:opacity-60"
                >
                  {loadingStream
                    ? 'Authorizing Protected Stream...'
                    : initialProgressSeconds > 10
                    ? `▶ Resume from ${Math.floor(initialProgressSeconds / 60)}m`
                    : '▶ Play Video'}
                </button>
                {streamError && (
                  <p className="mt-4 rounded-xl bg-red-950/80 px-4 py-2 text-xs text-red-200 border border-red-400/30">
                    {streamError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase text-[#39E3C5]">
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

            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
              {item.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/80">
              {item.description}
            </p>

            {Array.isArray(item.tags) && item.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-[#103F42] px-3 py-1 font-mono text-[11px] text-white/75"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-white/10 bg-[#103F42] p-6 lg:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">
              Related Releases
            </h2>
            <div className="mt-4 space-y-3">
              {related.length === 0 ? (
                <p className="text-xs text-white/60">More releases coming soon.</p>
              ) : (
                related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/dashboard/content/${rel.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#092C2F] p-2.5 transition hover:border-[#09C9AC]"
                  >
                    <img
                      src={rel.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                      alt={rel.title}
                      className="h-14 w-24 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-white truncate">{rel.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase text-[#39E3C5]">
                        {rel.content_type}
                      </p>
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
