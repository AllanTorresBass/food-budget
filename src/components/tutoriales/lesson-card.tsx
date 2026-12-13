import Link from "next/link";
import { Check, Play } from "lucide-react";
import { Badge } from "@/components/ui";
import { TutorialPoster } from "@/components/tutoriales/poster";
import { cn } from "@/lib/utils/cn";
import type { TutorialLesson } from "@/types/tutoriales";

export interface LessonCardProps {
  lesson: TutorialLesson;
  viewed?: boolean;
  completed?: boolean;
  from?: string;
  size?: "md" | "lg";
}

export function LessonCard({
  lesson,
  viewed,
  completed,
  from = "hub",
  size = "md",
}: LessonCardProps) {
  const hasVideo = Boolean(lesson.videoUrl);
  return (
    <Link
      href={`/tutoriales/${lesson.slug}?from=${from}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      <span className="relative block">
        <TutorialPoster tone={lesson.posterTone} title={lesson.title} className="rounded-none" />
        {hasVideo ? (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
              <Play className="size-5 translate-x-0.5" aria-hidden />
              <span className="sr-only">Reproducir video</span>
            </span>
          </span>
        ) : null}
      </span>
      <span className="flex flex-1 flex-col gap-2 p-4">
        <span className="flex flex-wrap items-center gap-2">
          <Badge tone={lesson.kind === "journey" ? "primary" : "neutral"}>
            {lesson.kind === "journey" ? "Jornada" : "Módulo"}
          </Badge>
          {hasVideo ? <Badge tone="primary">Video</Badge> : <Badge>Guía escrita</Badge>}
          <span className="text-xs text-muted-foreground">{lesson.durationMin} min</span>
          {completed ? (
            <Badge tone="primary">
              <Check className="size-3" aria-hidden />
              Completada
            </Badge>
          ) : viewed ? (
            <Badge>Vista</Badge>
          ) : null}
        </span>
        <span className={cn("font-semibold text-foreground", size === "lg" ? "text-base" : "text-sm")}>
          {lesson.title}
        </span>
        <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{lesson.paraQue}</span>
      </span>
    </Link>
  );
}
