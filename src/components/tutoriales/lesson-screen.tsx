"use client";

import Link from "next/link";
import { Empty, PageHeader, linkButtonClass } from "@/components/ui";
import { LessonView } from "@/components/tutoriales/lesson-view";
import { useTutoriales } from "@/hooks/use-tutoriales";

export interface LessonScreenProps {
  slug: string;
  source?: string;
}

export function LessonScreen({ slug, source }: LessonScreenProps) {
  const { bySlug, catalog } = useTutoriales();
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
              <Link href={`/tutoriales/${item.slug}`} className="text-sm font-medium text-primary hover:underline">
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={lesson.kind === "journey" ? "Jornada" : "Módulo"}
        title={lesson.title}
        subtitle={`${lesson.durationMin} min · ${lesson.relatedLabel}`}
        actions={
          <Link href="/tutoriales" className={linkButtonClass.secondary}>
            Todas las lecciones
          </Link>
        }
      />
      <LessonView lesson={lesson} source={source} />
    </div>
  );
}
