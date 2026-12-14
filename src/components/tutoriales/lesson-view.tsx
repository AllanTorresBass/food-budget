"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Circle, CircleDot } from "lucide-react";
import {
  Badge,
  Banner,
  Button,
  Panel,
  PanelTitle,
  Segmented,
  linkButtonClass,
} from "@/components/ui";
import { LessonMobileDock, LessonNeighborControls } from "@/components/tutoriales/lesson-chrome";
import { VideoPlayer, seekTutorialVideo } from "@/components/tutoriales/video-player";
import { WhyWhenWhat } from "@/components/tutoriales/why-when-what";
import { useTutoriales } from "@/hooks/use-tutoriales";
import { cn } from "@/lib/utils/cn";
import type { TutorialLesson, TutorialSource } from "@/types/tutoriales";

const SOURCES: readonly TutorialSource[] = ["hub", "nav", "contextual", "empty-state"];

function parseSource(raw: string | undefined): TutorialSource {
  if (raw && (SOURCES as readonly string[]).includes(raw)) return raw as TutorialSource;
  return "hub";
}

type AsideTab = "outline" | "chapters" | "practice" | "traps";

function formatChapterTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export interface LessonViewProps {
  lesson: TutorialLesson;
  source?: string;
  prev?: TutorialLesson;
  next?: TutorialLesson;
}

export function LessonView({ lesson, source, prev, next }: LessonViewProps) {
  const {
    hydrated,
    progress,
    embed,
    markViewed,
    markCompleted,
    bySlug,
    journeyOutline,
  } = useTutoriales();
  const from = parseSource(source);
  const record = progress.lessons[lesson.slug];
  const video = embed(lesson.videoUrl);
  const canSeek = video?.kind === "file";
  const outline = journeyOutline(lesson.slug);

  const [asideTab, setAsideTab] = useState<AsideTab>("outline");
  const [activeChapterSeconds, setActiveChapterSeconds] = useState(0);

  const segmentedOptions = useMemo(() => {
    const opts: { value: AsideTab; label: string }[] = [
      { value: "outline", label: "Recorrido" },
      { value: "chapters", label: "Capítulos" },
      { value: "practice", label: "Práctica" },
    ];
    if (lesson.traps.length > 0) opts.push({ value: "traps", label: "Trampas" });
    return opts;
  }, [lesson.traps.length]);

  useEffect(() => {
    markViewed(lesson.slug, from);
  }, [lesson.slug, from, markViewed]);

  useEffect(() => {
    setAsideTab("outline");
    setActiveChapterSeconds(0);
  }, [lesson.slug]);

  const onTimeUpdate = (seconds: number) => {
    if (!canSeek || lesson.chapters.length === 0) return;
    let current = lesson.chapters[0]?.seconds ?? 0;
    for (const ch of lesson.chapters) {
      if (seconds >= ch.seconds) current = ch.seconds;
    }
    setActiveChapterSeconds(current);
  };

  const statusBadge =
    !hydrated ? null : record?.completedAt ? (
      <Badge tone="primary">Completada</Badge>
    ) : record?.viewedAt ? (
      <Badge>Vista</Badge>
    ) : null;

  const outlinePanel = (
    <Panel>
      <PanelTitle aside={statusBadge}>En esta jornada</PanelTitle>
      <ol className="flex flex-col gap-1">
        {outline.map((item) => {
          const node = bySlug(item.slug);
          if (!node) return null;
          const isCurrent = item.slug === lesson.slug;
          const done = Boolean(progress.lessons[item.slug]?.completedAt);
          const viewed = Boolean(progress.lessons[item.slug]?.viewedAt);
          return (
            <li key={item.slug}>
              <Link
                href={`/tutoriales/${item.slug}?from=nav`}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
                  isCurrent
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-foreground hover:bg-muted",
                )}
                aria-current={isCurrent ? "page" : undefined}
              >
                {done ? (
                  <Check className="size-3.5 shrink-0 text-primary" aria-hidden />
                ) : isCurrent ? (
                  <CircleDot className="size-3.5 shrink-0 text-primary" aria-hidden />
                ) : viewed ? (
                  <Circle className="size-3.5 shrink-0 fill-muted-foreground/30 text-muted-foreground" aria-hidden />
                ) : (
                  <Circle className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <span className="min-w-0 flex-1 truncate">{node.title}</span>
                {item.kind === "journey" ? (
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Jornada
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </Panel>
  );

  const chaptersPanel = (
    <Panel>
      <PanelTitle>Capítulos</PanelTitle>
      <ol className="flex flex-col gap-1">
        {lesson.chapters.map((ch) => {
          const active = canSeek && ch.seconds === activeChapterSeconds;
          const body = (
            <>
              <span className="min-w-0 flex-1 text-left">{ch.title}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatChapterTime(ch.seconds)}
              </span>
            </>
          );
          if (!canSeek) {
            return (
              <li
                key={ch.title}
                className="flex items-center gap-2 px-2 py-1.5 text-sm text-foreground"
              >
                {body}
              </li>
            );
          }
          return (
            <li key={ch.title}>
              <button
                type="button"
                onClick={() => seekTutorialVideo(ch.seconds)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-muted",
                  active ? "bg-primary/10 font-medium text-primary" : "text-foreground",
                )}
              >
                {body}
              </button>
            </li>
          );
        })}
      </ol>
    </Panel>
  );

  const practicePanel = (
    <Panel>
      <PanelTitle>Hazlo en la app</PanelTitle>
      <ul className="mb-4 list-disc space-y-2 pl-4 text-sm text-muted-foreground">
        {lesson.checklist.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Link
        href={lesson.relatedHref}
        className={cn(linkButtonClass.secondary, "w-full")}
      >
        {lesson.relatedLabel}
      </Link>
      {hydrated && !record?.completedAt ? (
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
  );

  const trapsPanel =
    lesson.traps.length > 0 ? (
      <Banner tone="warn">
        <p className="font-medium">Trampas frecuentes</p>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          {lesson.traps.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Banner>
    ) : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
        <div className="flex flex-col gap-6">
          <VideoPlayer
            lesson={lesson}
            embed={video}
            activeChapterSeconds={canSeek ? activeChapterSeconds : undefined}
            onTimeUpdate={canSeek ? onTimeUpdate : undefined}
          />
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
          <LessonNeighborControls
            prev={prev}
            next={next}
            progress={progress}
            variant="end"
          />
        </div>

        <aside className="flex h-fit flex-col gap-4 lg:sticky lg:top-6">
          <div className="flex flex-col gap-4 lg:hidden">
            <Segmented
              label="Secciones de la lección"
              value={asideTab}
              onChange={setAsideTab}
              options={segmentedOptions}
              className="w-full"
            />
            {asideTab === "outline" ? outlinePanel : null}
            {asideTab === "chapters" ? chaptersPanel : null}
            {asideTab === "practice" ? practicePanel : null}
            {asideTab === "traps" ? trapsPanel : null}
          </div>

          <div className="hidden flex-col gap-4 lg:flex">
            {outlinePanel}
            {chaptersPanel}
            {practicePanel}
            {trapsPanel}
            <Banner>
              Contenido educativo. No sustituye asesoría contable, tributaria ni laboral.
            </Banner>
          </div>
        </aside>
      </div>

      <Banner className="lg:hidden">
        Contenido educativo. No sustituye asesoría contable, tributaria ni laboral.
      </Banner>

      <LessonMobileDock
        prev={prev}
        next={next}
        practiceHref={lesson.relatedHref}
        practiceLabel={lesson.relatedLabel}
      />
    </div>
  );
}
