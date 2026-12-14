"use client";

import Link from "next/link";
import { Empty, PageHeader, linkButtonClass } from "@/components/ui";
import {
  LessonNeighborControls,
  LessonSequenceBar,
} from "@/components/tutoriales/lesson-chrome";
import { LessonView } from "@/components/tutoriales/lesson-view";
import { useTutoriales } from "@/hooks/use-tutoriales";

export interface LessonScreenProps {
  slug: string;
  source?: string;
}

export function LessonScreen({ slug, source }: LessonScreenProps) {
  const { bySlug, catalog, neighbors, walkPosition, progress } = useTutoriales();
  const lesson = bySlug(slug);

  if (!lesson) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Aprender"
          title="Lección no encontrada"
          subtitle="Ese enlace ya no existe o cambió de nombre. Elige otra lección del hub."
        />
        <Empty
          action={
            <Link href="/tutoriales" className={linkButtonClass.primary}>
              Ver tutoriales
            </Link>
          }
        >
          No hay una guía con el identificador “{slug}”.
        </Empty>
        <ul className="grid gap-2 sm:grid-cols-2">
          {catalog.slice(0, 8).map((item) => (
            <li key={item.slug}>
              <Link
                href={`/tutoriales/${item.slug}?from=hub`}
                className="text-sm font-medium text-primary hover:underline"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const pos = walkPosition(lesson.slug);
  const nav = neighbors(lesson.slug);
  const prev = nav.prev ? bySlug(nav.prev) : undefined;
  const next = nav.next ? bySlug(nav.next) : undefined;

  return (
    <div className="flex flex-col gap-4 pb-24 lg:gap-6 lg:pb-0">
      <PageHeader
        eyebrow={lesson.kind === "journey" ? "Jornada" : "Módulo"}
        title={lesson.title}
        subtitle={`${lesson.durationMin} min · ${lesson.relatedLabel}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <LessonNeighborControls prev={prev} next={next} progress={progress} variant="header" />
            <Link
              href="/tutoriales"
              className="inline-flex h-9 items-center rounded-lg px-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Tutoriales
            </Link>
          </div>
        }
      />
      {pos ? (
        <LessonSequenceBar label={pos.label} index={pos.index} total={pos.total} />
      ) : null}
      <LessonView lesson={lesson} source={source} prev={prev} next={next} />
    </div>
  );
}
