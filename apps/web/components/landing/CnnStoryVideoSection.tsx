'use client';

import { useEffect, useRef, useState } from 'react';

export function CnnStoryVideoSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  function startPlayback() {
    const video = videoRef.current;
    if (!video) return;
    setIsPlaying(true);
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback to muted playback if browser autoplay policy rejects unmuted playback.
        video.muted = true;
        video.play().catch(() => {
          setIsPlaying(false);
        });
      });
    }
  }

  useEffect(() => {
    const handlePlayEvent = () => {
      startPlayback();
    };
    window.addEventListener('slumart:play-story-video', handlePlayEvent);

    if (window.location.hash === '#cnn-story-video') {
      const el = document.getElementById('cnn-story-video');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      startPlayback();
    }

    return () => {
      window.removeEventListener('slumart:play-story-video', handlePlayEvent);
    };
  }, []);

  return (
    <section
      id="cnn-story-video"
      className="bg-white py-14 lg:py-20 px-4 text-[#111111] border-b border-[#E2E8F0]"
    >
      <div className="container">
        <div className="grid items-center gap-8 rounded-2xl border border-[#E2E8F0] bg-[#111111] p-6 sm:p-10 text-white lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#CC0000]/15 border border-[#CC0000]/45 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-white">
              <span className="h-2 w-2 rounded-full bg-[#CC0000]" />
              CNN International · #MyFreedomDay
            </span>
            <h2 className="mt-3 text-[1.5rem] sm:text-[1.875rem] leading-[1.2] tracking-[-0.015em] font-bold text-white">
              Nigerian children honor CNN with handcrafted portraits
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-[1.6] text-white/75">
              Watch CNN cover how Slum Art Foundation youth created recycled paper mosaic portraits
              of CNN anchors and reporters to build safe PET-bottle classrooms.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('slumart:open-portrait-purchase'))}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E09200]"
              >
                Get Your Own Portrait
              </button>
              <a
                href="https://edition.cnn.com/2026/04/14/world/video/mfd-lagos-art"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition hover:border-[#CC0000] hover:text-white"
              >
                Watch on CNN.com →
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-xl border border-white/15 bg-black">
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                poster="/slumart-ui/foundation/lagos-freedom-collage.jpg"
                className="aspect-video w-full"
                onPlay={() => setIsPlaying(true)}
                onPause={() => {
                  if (!videoRef.current?.seeking) setIsPlaying(false);
                }}
                onEnded={() => setIsPlaying(false)}
              >
                <source src="/slumart-ui/cnn/cnn_myfreedomday_slumart.mp4" type="video/mp4" />
                <source
                  src="https://clips-mp4-aka.warnermediacdn.com/cnn/clips/2026-04/2227833-3478c2c60e024eebbd46c000d096f04d/mp4/mfd-lagos-art-2227833-1920x1080_8000k.mp4"
                  type="video/mp4"
                />
              </video>

              {!isPlaying && (
                <button
                  type="button"
                  onClick={startPlayback}
                  aria-label="Play CNN Slum Art video"
                  className="group absolute inset-0 flex items-center justify-center bg-black/30 transition hover:bg-black/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC0000]"
                >
                  <span className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-[#CC0000] text-white shadow-[0_0_0_10px_rgba(204,0,0,0.28)] transition duration-200 group-hover:scale-105 group-hover:bg-[#E00000]">
                    <svg
                      className="ml-1.5 h-8 w-8 sm:h-10 sm:w-10"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M8 5.14v14l11-7-11-7z" />
                    </svg>
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
