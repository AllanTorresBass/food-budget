import { Badge } from "@/components/ui";
import { TutorialPoster } from "@/components/tutoriales/poster";
import type { VideoEmbed } from "@/lib/tutoriales/embed";
import type { TutorialLesson } from "@/types/tutoriales";

export interface VideoPlayerProps {
  lesson: TutorialLesson;
  embed?: VideoEmbed;
}

export function VideoPlayer({ lesson, embed }: VideoPlayerProps) {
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
          className="tutorial-player aspect-video w-full"
          controls
          preload="metadata"
          title={lesson.title}
          crossOrigin="anonymous"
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
