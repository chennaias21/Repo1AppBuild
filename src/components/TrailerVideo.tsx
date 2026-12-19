"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

/**
 * Homepage trailer. Click-to-play facade: the YouTube player is only loaded
 * after the visitor clicks, so the page stays fast. Hidden until
 * SITE.trailerYoutubeId is set.
 */
export default function TrailerVideo() {
  const id = SITE.trailerYoutubeId;
  const [playing, setPlaying] = useState(false);
  if (!id) return null;

  return (
    <section aria-label="Course trailer" className="border-b border-line">
      <div className="container-page py-12">
        <h2 className="text-center text-2xl font-bold text-heading">See what you will learn in 75 seconds</h2>
        <div className="mx-auto mt-6 aspect-video w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-ink shadow-card">
          {playing ? (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
              title="SkillSopan course trailer"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group relative h-full w-full"
              aria-label="Play the course trailer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/15">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cta text-cta-ink shadow-card">
                  <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
