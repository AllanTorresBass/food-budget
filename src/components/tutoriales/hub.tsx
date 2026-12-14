"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, FlaskConical } from "lucide-react";
import { Badge, Field, Input, Panel, PanelTitle, Skeleton, linkButtonClass } from "@/components/ui";
import { LessonCard } from "@/components/tutoriales/lesson-card";
import { WhyWhenWhat } from "@/components/tutoriales/why-when-what";
import { useTutoriales } from "@/hooks/use-tutoriales";

export function TutorialesHub() {
  const {
    hydrated,
    progress,
    stats,
    journeys,
    moduleGroups,
    catalog,
    search,
    bySlug,
    continueSlug,
  } = useTutoriales();
  const [query, setQuery] = useState("");
  const intro = bySlug("la-app");
  const continueTarget = bySlug(continueSlug());
  const hasStarted = Boolean(progress.lastSlug) || stats.viewed > 0;

  const filtered = useMemo(() => (query.trim() ? search(query) : catalog), [query, search, catalog]);
  const isFilter = query.trim().length > 0;

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true" aria-label="Cargando tutoriales">
        <Skeleton className="h-28" />
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-48" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {intro ? <WhyWhenWhat lesson={intro} /> : null}

      {!hasStarted && intro?.videoUrl ? (
        <Panel className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <PanelTitle>Empezá por aquí</PanelTitle>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Un minuto para entender para qué, cuándo y por qué usar Food Budget. Después seguís con
              Fundamentos.
            </p>
          </div>
          <Link href={`/tutoriales/${intro.slug}?from=hub`} className={linkButtonClass.primary}>
            Ver: {intro.title}
          </Link>
        </Panel>
      ) : null}

      <Panel className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <PanelTitle>
            Tu progreso
            <span className="sr-only">
              {stats.viewed} de {stats.total} lecciones vistas
            </span>
          </PanelTitle>
          <p className="text-sm text-muted-foreground">
            {stats.viewed} de {stats.total} lecciones vistas · {stats.completed} marcadas como hechas
          </p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={stats.total}
            aria-valuenow={stats.viewed}
            aria-label="Progreso de tutoriales"
          >
            <div
              className="h-full bg-primary motion-reduce:transition-none"
              style={{ width: `${stats.total ? (stats.viewed / stats.total) * 100 : 0}%` }}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasStarted && continueTarget ? (
            <Link
              href={`/tutoriales/${continueTarget.slug}?from=hub`}
              className={linkButtonClass.primary}
            >
              Continuar: {continueTarget.title}
            </Link>
          ) : (
            <Link href="/tutoriales/fundamentos?from=hub" className={linkButtonClass.primary}>
              Empieza Fundamentos
            </Link>
          )}
          <Link href="/ejemplo" className={linkButtonClass.secondary}>
            <FlaskConical className="size-4" aria-hidden />
            Ejemplo de panquecas
          </Link>
        </div>
      </Panel>

      <Field label="Buscar lección">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Merma, canal, inventario…"
          autoComplete="off"
        />
      </Field>

      {isFilter ? (
        <section>
          <h2 className="mb-3 text-base font-semibold text-foreground">Resultados</h2>
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ninguna lección coincide.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((lesson) => (
                <LessonCard
                  key={lesson.slug}
                  lesson={lesson}
                  viewed={Boolean(progress.lessons[lesson.slug]?.viewedAt)}
                  completed={Boolean(progress.lessons[lesson.slug]?.completedAt)}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <section>
            <div className="mb-3 flex items-end justify-between gap-2">
              <h2 className="text-base font-semibold text-foreground">Jornadas</h2>
              <Badge>Un video por recorrido</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {journeys.map((lesson) => (
                <LessonCard
                  key={lesson.slug}
                  lesson={lesson}
                  size="lg"
                  viewed={Boolean(progress.lessons[lesson.slug]?.viewedAt)}
                  completed={Boolean(progress.lessons[lesson.slug]?.completedAt)}
                />
              ))}
            </div>
          </section>

          {moduleGroups.map((group) => {
            const lessons = group.slugs
              .map((slug) => catalog.find((l) => l.slug === slug))
              .filter((l): l is NonNullable<typeof l> => Boolean(l));
            return (
              <section key={group.group}>
                <h2 className="mb-3 text-base font-semibold text-foreground">{group.title}</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {lessons.map((lesson) => (
                    <LessonCard
                      key={lesson.slug}
                      lesson={lesson}
                      viewed={Boolean(progress.lessons[lesson.slug]?.viewedAt)}
                      completed={Boolean(progress.lessons[lesson.slug]?.completedAt)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}

      <p className="text-sm text-muted-foreground">
        <BookOpen className="mr-1 inline size-4 align-text-bottom" aria-hidden />
        El método escrito sigue en{" "}
        <Link href="/docs" className="font-medium text-primary hover:underline">
          Documentación
        </Link>
        . Tutoriales es para entender; Caso y Ejemplo son para practicar.
      </p>
    </div>
  );
}
