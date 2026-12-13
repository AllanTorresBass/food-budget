"use client";

import Link from "next/link";
import { CircleHelp } from "lucide-react";
import { useTutoriales } from "@/hooks/use-tutoriales";
import { cn } from "@/lib/utils/cn";

export interface TutorialEntryProps {
  moduleHref: string;
  className?: string;
}

export function TutorialEntry({ moduleHref, className }: TutorialEntryProps) {
  const { byHref } = useTutoriales();
  const lesson = byHref(moduleHref);
  if (!lesson) return null;

  return (
    <Link
      href={`/tutoriales/${lesson.slug}?from=contextual`}
      className={cn(
        "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted",
        className,
      )}
    >
      <CircleHelp className="size-4" aria-hidden />
      Ver tutorial
    </Link>
  );
}

export interface TutorialWhyLinkProps {
  moduleHref: string;
  label?: string;
}

export function TutorialWhyLink({
  moduleHref,
  label = "Ver por qué este paso va primero",
}: TutorialWhyLinkProps) {
  const { byHref } = useTutoriales();
  const lesson = byHref(moduleHref);
  if (!lesson) return null;

  return (
    <Link
      href={`/tutoriales/${lesson.slug}?from=empty-state`}
      className="text-sm font-medium text-primary hover:underline"
    >
      {label}
    </Link>
  );
}
