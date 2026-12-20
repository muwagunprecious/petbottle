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
    <DashboardShell theme="studio" profile={profile}>
      <div className="mx-auto max-w-[1200px] px-6 py-10 sm:py-14">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold underline text-[#111111] transition hover:text-[#8B7D66]"
        >
          ← Back to SlumFilms Library
        </Link>

        {/* Screening Frame */}
        <div className="mt-5 overflow-hidden rounded-[12px] border border-[#E7DFD0] bg-[#111111] shadow-[0_10px_30px_rgba(17,17,17,0.08)]">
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
              className="aspect-video w-full bg-[#111111]"
            />
          ) : (
            <div className="relative aspect-video w-full overflow-hidden">
              <img src={cover} alt={item.title} className="h-full w-full object-cover opacity-65" />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0E0C0A]/45 p-6 text-center">
                <button
                  type="button"
                  onClick={requestStream}
                  disabled={loadingStream}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#E7C86E] px-7 text-[13px] font-semibold tracking-[0.03em] text-[#111111] transition hover:bg-[#DFBE58] disabled:opacity-60"
                >
                  {loadingStream
                    ? 'Authorizing Protected Stream...'
                    : initialProgressSeconds > 10
                    ? `▶ Resume from ${Math.floor(initialProgressSeconds / 60)}m`
                    : '▶ Watch Film'}
                </button>
                {streamError && (
                  <p className="mt-4 rounded-[8px] border border-[#B42318]/40 bg-[#FCFBF7] px-4 py-2 text-xs font-medium text-[#B42318]">
                    {streamError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Details & Related */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-[0.03em] text-[#5B4F40]">
              <span className="rounded-full bg-[#F5F1E8] px-3 py-1">
                {item.category?.name || item.content_type}
              </span>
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

            <h1 className="mt-4 [font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-[2rem] sm:text-[2.5rem] leading-[1.1] tracking-[-0.02em] font-semibold text-[#111111]">
              {item.title}
            </h1>
            <p className="mt-4 text-base leading-[1.7] text-[#5B4F40]">
              {item.description}
            </p>

            {Array.isArray(item.tags) && item.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#E7DFD0] bg-[#F5F1E8] px-3 py-1 text-xs font-medium text-[#5B4F40]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-[12px] border border-[#E7DFD0] bg-white p-6 shadow-[0_10px_30px_rgba(17,17,17,0.08)] lg:col-span-4">
            <h2 className="[font-family:'Iowan_Old_Style','Baskerville','Georgia',serif] text-xl font-semibold text-[#111111]">
              Related Releases
            </h2>
            <div className="mt-4 space-y-3">
              {related.length === 0 ? (
                <p className="text-xs text-[#5B4F40]">More releases coming soon.</p>
              ) : (
                related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/dashboard/content/${rel.slug}`}
                    className="flex items-center gap-3 rounded-[8px] border border-[#E7DFD0] bg-[#FCFBF7] p-2.5 transition hover:border-[#8B7D66]"
                  >
                    <img
                      src={rel.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                      alt={rel.title}
                      className="h-14 w-24 shrink-0 rounded-[4px] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111111] truncate">{rel.title}</p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#8B7D66]">{rel.content_type}</p>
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
