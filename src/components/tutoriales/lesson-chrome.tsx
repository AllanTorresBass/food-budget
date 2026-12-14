"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { TutorialLesson, TutorialProgress } from "@/types/tutoriales";

export interface LessonSequenceBarProps {
  label: string;
  index: number;
  total: number;
  className?: string;
}

export function LessonSequenceBar({ label, index, total, className }: LessonSequenceBarProps) {
  const pct = total > 0 ? ((index + 1) / total) * 100 : 0;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-label={label}
      >
        <div
          className="h-full bg-primary motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export interface LessonNeighborControlsProps {
  prev?: TutorialLesson;
  next?: TutorialLesson;
  progress: TutorialProgress;
  /** Compact header row (desktop) vs end-of-content text links. */
  variant?: "header" | "end";
  className?: string;
}

function statusIcon(progress: TutorialProgress, slug: string) {
  if (progress.lessons[slug]?.completedAt) {
    return <Check className="size-3.5 shrink-0 text-primary" aria-hidden />;
  }
  return null;
}

export function LessonNeighborControls({
  prev,
  next,
  progress,
  variant = "header",
  className,
}: LessonNeighborControlsProps) {
  if (!prev && !next) return null;

  if (variant === "end") {
    return (
      <nav
        className={cn(
          "hidden flex-col gap-3 border-t border-border pt-4 text-sm lg:flex lg:flex-row lg:justify-between",
          className,
        )}
        aria-label="Lecciones vecinas"
      >
        {prev ? (
          <Link
            href={`/tutoriales/${prev.slug}?from=nav`}
            className="inline-flex max-w-full items-center gap-2 font-medium text-primary hover:underline"
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden />
            <span className="truncate">Anterior: {prev.title}</span>
            {statusIcon(progress, prev.slug)}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/tutoriales/${next.slug}?from=nav`}
            className="inline-flex max-w-full items-center gap-2 font-medium text-primary hover:underline lg:ml-auto"
          >
            {statusIcon(progress, next.slug)}
            <span className="truncate">Siguiente: {next.title}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden />
          </Link>
        ) : null}
      </nav>
    );
  }

  return (
    <nav className={cn("hidden items-center gap-2 lg:flex", className)} aria-label="Navegación de lección">
      {prev ? (
        <Link
          href={`/tutoriales/${prev.slug}?from=nav`}
          className="inline-flex h-9 max-w-[11rem] items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-foreground hover:bg-muted"
          title={prev.title}
        >
          <ArrowLeft className="size-4 shrink-0" aria-hidden />
          <span className="truncate">Anterior</span>
        </Link>
      ) : null}
      {next ? (
        <Link
          href={`/tutoriales/${next.slug}?from=nav`}
          className="inline-flex h-9 max-w-[14rem] items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:brightness-110"
          title={next.title}
        >
          <span className="truncate">Siguiente</span>
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}

export interface LessonMobileDockProps {
  prev?: TutorialLesson;
  next?: TutorialLesson;
  /** When there is no next lesson, practice CTA. */
  practiceHref: string;
  practiceLabel: string;
}

export function LessonMobileDock({
  prev,
  next,
  practiceHref,
  practiceLabel,
}: LessonMobileDockProps) {
  return (
    <nav
      className="fixed inset-x-0 z-[29] border-t border-border bg-card/95 px-3 py-2 backdrop-blur-sm lg:hidden"
      style={{ bottom: "calc(3.5rem + env(safe-area-inset-bottom, 0px))" }}
      aria-label="Navegación de lección"
    >
      <div className="mx-auto flex max-w-lg items-stretch gap-2">
        {prev ? (
          <Link
            href={`/tutoriales/${prev.slug}?from=nav`}
            className="inline-flex min-w-0 flex-1 flex-col items-start justify-center gap-0.5 rounded-lg border border-border bg-card px-3 py-2 text-left hover:bg-muted"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <ArrowLeft className="size-3.5" aria-hidden />
              Anterior
            </span>
            <span className="w-full truncate text-sm font-medium text-foreground">{prev.title}</span>
          </Link>
        ) : (
          <span className="flex-1" aria-hidden />
        )}
        {next ? (
          <Link
            href={`/tutoriales/${next.slug}?from=nav`}
            className="inline-flex min-w-0 flex-[1.4] flex-col items-end justify-center gap-0.5 rounded-lg bg-primary px-3 py-2 text-right text-primary-foreground hover:brightness-110"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground/80">
              Siguiente
              <ArrowRight className="size-3.5" aria-hidden />
            </span>
            <span className="w-full truncate text-sm font-medium">{next.title}</span>
          </Link>
        ) : (
          <Link
            href={practiceHref}
            className="inline-flex min-w-0 flex-[1.4] flex-col items-end justify-center gap-0.5 rounded-lg bg-primary px-3 py-2 text-right text-primary-foreground hover:brightness-110"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-primary-foreground/80">
              Practicar
            </span>
            <span className="w-full truncate text-sm font-medium">{practiceLabel}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
