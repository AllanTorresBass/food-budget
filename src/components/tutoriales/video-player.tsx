"use client";

import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui";
import { TutorialPoster } from "@/components/tutoriales/poster";
import type { VideoEmbed } from "@/lib/tutoriales/embed";
import type { TutorialLesson } from "@/types/tutoriales";

export const TUTORIAL_VIDEO_ID = "tutorial-lesson-video";

export interface VideoPlayerProps {
  lesson: TutorialLesson;
  embed?: VideoEmbed;
  /** Active chapter seconds highlight (file embeds). */
  activeChapterSeconds?: number;
  onTimeUpdate?: (seconds: number) => void;
}

export function seekTutorialVideo(seconds: number): void {
  if (typeof document === "undefined") return;
  const el = document.getElementById(TUTORIAL_VIDEO_ID);
  if (!(el instanceof HTMLVideoElement)) return;
  el.currentTime = Math.max(0, seconds);
  void el.play().catch(() => {
    /* autoplay may be blocked; seek still applied */
  });
}

export function VideoPlayer({
  lesson,
  embed,
  activeChapterSeconds,
  onTimeUpdate,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !onTimeUpdate) return;
    const handler = () => onTimeUpdate(el.currentTime);
    el.addEventListener("timeupdate", handler);
    return () => el.removeEventListener("timeupdate", handler);
  }, [onTimeUpdate]);

  if (embed?.kind === "youtube" || embed?.kind === "vimeo") {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <iframe
          title={`Video: ${lesson.title}`}
          src={embed.src}
          className="aspect-video w-full"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  if (embed?.kind === "file") {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <video
          id={TUTORIAL_VIDEO_ID}
          ref={videoRef}
          className="tutorial-player aspect-video w-full"
          controls
          preload="metadata"
          title={lesson.title}
          crossOrigin="anonymous"
          data-active-chapter={
            activeChapterSeconds !== undefined ? String(activeChapterSeconds) : undefined
          }
        >
          <source src={embed.src} />
          {embed.captionsSrc ? (
            <track
              kind="captions"
              srcLang="es"
              label="Español"
              src={embed.captionsSrc}
              default
            />
          ) : null}
          Tu navegador no reproduce este video. Usa la transcripción.
        </video>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <TutorialPoster tone={lesson.posterTone} title={lesson.title} className="rounded-none" />
      <div className="flex flex-wrap items-center gap-2 p-4">
        <Badge>Guía escrita</Badge>
        <p className="text-sm text-muted-foreground">
          El video de esta lección está en preparación. Mientras tanto sigue la transcripción y el
          checklist.
        </p>
      </div>
    </div>
  );
}
