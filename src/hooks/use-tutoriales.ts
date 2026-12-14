"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { tutorialesLocalService } from "@/lib/services/tutoriales/TutorialesLocalService";
import type { TutorialProgress, TutorialSource } from "@/types/tutoriales";

export function useTutoriales() {
  const [progress, setProgress] = useState<TutorialProgress>(() => tutorialesLocalService.emptyProgress());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(tutorialesLocalService.loadProgress());
    setHydrated(true);
  }, []);

  const catalog = useMemo(() => tutorialesLocalService.catalog(), []);
  const journeys = useMemo(() => tutorialesLocalService.journeys(), []);
  const moduleGroups = useMemo(() => tutorialesLocalService.moduleGroups(), []);
  const stats = useMemo(() => tutorialesLocalService.stats(progress), [progress]);

  const bySlug = useCallback((slug: string) => tutorialesLocalService.bySlug(slug), []);
  const byHref = useCallback((href: string) => tutorialesLocalService.byHref(href), []);
  const neighbors = useCallback((slug: string) => tutorialesLocalService.neighbors(slug), []);
  const walkPosition = useCallback((slug: string) => tutorialesLocalService.walkPosition(slug), []);
  const journeyOutline = useCallback(
    (slug: string) => tutorialesLocalService.journeyOutline(slug),
    [],
  );
  const continueSlug = useCallback(
    () => tutorialesLocalService.continueSlug(progress),
    [progress],
  );
  const search = useCallback((query: string) => tutorialesLocalService.search(query), []);
  const embed = useCallback((url: string | undefined) => tutorialesLocalService.embed(url), []);

  const markViewed = useCallback((slug: string, source: TutorialSource) => {
    setProgress((prev) => tutorialesLocalService.markViewed(prev, slug, source));
  }, []);

  const markCompleted = useCallback((slug: string) => {
    setProgress((prev) => tutorialesLocalService.markCompleted(prev, slug));
  }, []);

  return {
    hydrated,
    progress,
    catalog,
    journeys,
    moduleGroups,
    stats,
    bySlug,
    byHref,
    neighbors,
    walkPosition,
    journeyOutline,
    continueSlug,
    search,
    embed,
    markViewed,
    markCompleted,
  };
}
