"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Badge, Banner, Button, Panel, PanelTitle, linkButtonClass } from "@/components/ui";
import { VideoPlayer } from "@/components/tutoriales/video-player";
import { WhyWhenWhat } from "@/components/tutoriales/why-when-what";
import { useTutoriales } from "@/hooks/use-tutoriales";
import type { TutorialLesson, TutorialSource } from "@/types/tutoriales";

const SOURCES: readonly TutorialSource[] = ["hub", "nav", "contextual", "empty-state"];

function parseSource(raw: string | undefined): TutorialSource {
  if (raw && (SOURCES as readonly string[]).includes(raw)) return raw as TutorialSource;
  return "hub";
}

interface LessonNeighborsNavProps {
  prev?: TutorialLesson;
  next?: TutorialLesson;
  placement: "top" | "bottom";
}

function LessonNeighborsNav({ prev, next, placement }: LessonNeighborsNavProps) {
  if (!prev && !next) return null;
  return (
    <nav
      className="flex flex-col gap-2 sm:flex-row sm:justify-between"
      aria-label={placement === "top" ? "Lecciones vecinas (arriba)" : "Lecciones vecinas"}
    >
      {prev ? (
        <Link href={`/tutoriales/${prev.slug}?from=hub`} className={linkButtonClass.secondary}>
          <ArrowLeft className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={`/tutoriales/${next.slug}?from=hub`} className={linkButtonClass.secondary}>
          <span className="truncate">{next.title}</span>
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}

export interface LessonViewProps {
  lesson: TutorialLesson;
  source?: string;
}

export function LessonView({ lesson, source }: LessonViewProps) {
  const { progress, neighbors, embed, markViewed, markCompleted, bySlug } = useTutoriales();
  const from = parseSource(source);
  const nav = neighbors(lesson.slug);
  const prev = nav.prev ? bySlug(nav.prev) : undefined;
  const next = nav.next ? bySlug(nav.next) : undefined;
  const record = progress.lessons[lesson.slug];
  const video = embed(lesson.videoUrl);

  useEffect(() => {
    markViewed(lesson.slug, from);
  }, [lesson.slug, from, markViewed]);

  return (
    <div className="flex flex-col gap-6">
      <LessonNeighborsNav prev={prev} next={next} placement="top" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
        <div className="flex flex-col gap-6">
          <VideoPlayer lesson={lesson} embed={video} />
          <WhyWhenWhat lesson={lesson} />
          <Panel>
            <PanelTitle>Transcripción</PanelTitle>
            <details className="text-sm leading-relaxed text-foreground">
              <summary className="cursor-pointer font-medium text-primary">Leer en español</summary>
              <div className="mt-3 flex flex-col gap-3 text-muted-foreground">
                {lesson.transcript.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </details>
          </Panel>
        </div>

        <aside className="flex h-fit flex-col gap-4 lg:sticky lg:top-6">
          <Panel>
            <PanelTitle
              aside={
                record?.completedAt ? (
                  <Badge tone="primary">Completada</Badge>
                ) : record?.viewedAt ? (
                  <Badge>Vista</Badge>
                ) : null
              }
            >
              Capítulos
            </PanelTitle>
            <ol className="flex flex-col gap-2">
              {lesson.chapters.map((ch) => (
                <li key={ch.title} className="text-sm text-foreground">
                  {ch.title}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {Math.floor(ch.seconds / 60)}:{String(ch.seconds % 60).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel>
            <PanelTitle>Hazlo en la app</PanelTitle>
            <ul className="mb-4 list-disc space-y-2 pl-4 text-sm text-muted-foreground">
              {lesson.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <Link href={lesson.relatedHref} className={linkButtonClass.primary}>
              {lesson.relatedLabel}
            </Link>
            {!record?.completedAt ? (
              <Button
                variant="secondary"
                className="mt-2 w-full"
                onClick={() => markCompleted(lesson.slug)}
              >
                <Check className="size-4" aria-hidden />
                Marcar como hecha
              </Button>
            ) : null}
          </Panel>

          {lesson.traps.length > 0 ? (
            <Banner tone="warn">
              <p className="font-medium">Trampas frecuentes</p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {lesson.traps.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Banner>
          ) : null}

          <Banner>
            Contenido educativo. No sustituye asesoría contable, tributaria ni laboral.
          </Banner>
        </aside>
      </div>

      <LessonNeighborsNav prev={prev} next={next} placement="bottom" />
    </div>
  );
}
