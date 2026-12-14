import { BaseService } from "@/lib/services/base/BaseService";
import {
  JOURNEY_SEQUENCE,
  MODULE_GROUPS,
  TUTORIAL_LESSONS,
  continueSlug,
  getLessonByHref,
  getLessonBySlug,
  journeyOutline,
  lessonsOfKind,
  neighborSlugs,
  walkPosition,
} from "@/lib/tutoriales/catalog";
import { parseVideoEmbed } from "@/lib/tutoriales/embed";
import {
  tutorialProgressSchema,
  type TutorialLesson,
  type TutorialProgress,
  type TutorialSource,
} from "@/types/tutoriales";

export const TUTORIALES_STORAGE_KEY = "food-budget:tutoriales:v1";

export function emptyProgress(): TutorialProgress {
  return { lessons: {} };
}

export class TutorialesLocalService extends BaseService {
  constructor() {
    super("TutorialesLocalService");
  }

  catalog(): TutorialLesson[] {
    return TUTORIAL_LESSONS;
  }

  journeys(): TutorialLesson[] {
    return lessonsOfKind("journey");
  }

  journeyOrder(): readonly string[] {
    return JOURNEY_SEQUENCE;
  }

  moduleGroups() {
    return MODULE_GROUPS;
  }

  bySlug(slug: string): TutorialLesson | undefined {
    return getLessonBySlug(slug);
  }

  byHref(href: string): TutorialLesson | undefined {
    return getLessonByHref(href);
  }

  neighbors(slug: string) {
    return neighborSlugs(slug);
  }

  walkPosition(slug: string) {
    return walkPosition(slug);
  }

  journeyOutline(slug: string) {
    return journeyOutline(slug);
  }

  continueSlug(progress: TutorialProgress): string {
    return continueSlug(progress);
  }

  embed(url: string | undefined) {
    if (!url) return undefined;
    return parseVideoEmbed(url);
  }

  emptyProgress(): TutorialProgress {
    return emptyProgress();
  }

  loadProgress(): TutorialProgress {
    if (typeof window === "undefined") return emptyProgress();
    const raw = window.localStorage.getItem(TUTORIALES_STORAGE_KEY);
    if (!raw) return emptyProgress();
    try {
      return tutorialProgressSchema.parse(JSON.parse(raw) as unknown);
    } catch (error: unknown) {
      this.logWarn("progreso ilegible; se reinicia", {
        message: error instanceof Error ? error.message : "unknown",
      });
      try {
        window.localStorage.setItem(`${TUTORIALES_STORAGE_KEY}:corrupt-backup`, raw);
      } catch (backupError: unknown) {
        this.logError("no se pudo guardar backup de progreso", {
          message: backupError instanceof Error ? backupError.message : "unknown",
        });
      }
      return emptyProgress();
    }
  }

  saveProgress(progress: TutorialProgress): TutorialProgress {
    if (typeof window === "undefined") return progress;
    window.localStorage.setItem(TUTORIALES_STORAGE_KEY, JSON.stringify(progress));
    return progress;
  }

  markViewed(progress: TutorialProgress, slug: string, source: TutorialSource): TutorialProgress {
    const existing = progress.lessons[slug];
    const next: TutorialProgress = {
      lessons: {
        ...progress.lessons,
        [slug]: {
          viewedAt: existing?.viewedAt ?? new Date().toISOString(),
          completedAt: existing?.completedAt,
        },
      },
      lastSlug: slug,
      lastSource: source,
    };
    return this.saveProgress(next);
  }

  markCompleted(progress: TutorialProgress, slug: string): TutorialProgress {
    const existing = progress.lessons[slug];
    const next: TutorialProgress = {
      ...progress,
      lessons: {
        ...progress.lessons,
        [slug]: {
          viewedAt: existing?.viewedAt ?? new Date().toISOString(),
          completedAt: existing?.completedAt ?? new Date().toISOString(),
        },
      },
      lastSlug: slug,
    };
    return this.saveProgress(next);
  }

  search(query: string): TutorialLesson[] {
    const q = query.trim().toLowerCase();
    if (!q) return TUTORIAL_LESSONS;
    return TUTORIAL_LESSONS.filter((l) => {
      const hay = `${l.title} ${l.keywords} ${l.paraQue} ${l.relatedLabel}`.toLowerCase();
      return hay.includes(q);
    });
  }

  stats(progress: TutorialProgress) {
    const total = TUTORIAL_LESSONS.length;
    const viewed = TUTORIAL_LESSONS.filter((l) => progress.lessons[l.slug]?.viewedAt).length;
    const completed = TUTORIAL_LESSONS.filter((l) => progress.lessons[l.slug]?.completedAt).length;
    return { total, viewed, completed };
  }
}

export const tutorialesLocalService = new TutorialesLocalService();
