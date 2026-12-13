import { z } from "zod";

export const tutorialKindSchema = z.enum(["journey", "module"]);

export const tutorialGroupSchema = z.enum([
  "intro",
  "fundamentos",
  "operacion",
  "analisis",
  "caso",
  "especialidades",
  "aprender",
]);

export const tutorialSourceSchema = z.enum(["hub", "nav", "contextual", "empty-state"]);

export const tutorialChapterSchema = z.object({
  title: z.string().min(1),
  seconds: z.number().int().nonnegative(),
});

export const tutorialLessonSchema = z.object({
  slug: z.string().min(1),
  kind: tutorialKindSchema,
  group: tutorialGroupSchema,
  title: z.string().min(1),
  durationMin: z.number().positive(),
  relatedHref: z.string().min(1),
  relatedLabel: z.string().min(1),
  keywords: z.string().min(1),
  paraQue: z.string().min(1),
  cuando: z.string().min(1),
  porQue: z.string().min(1),
  /** Absolute https URL or app path like `/tutoriales/recetas.mp4`. */
  videoUrl: z
    .string()
    .min(1)
    .refine(
      (v) =>
        (v.startsWith("/tutoriales/") && /\.(mp4|webm|ogg)$/i.test(v)) ||
        URL.canParse(v),
      { message: "videoUrl must be https or /tutoriales/*.mp4" },
    )
    .optional(),
  posterTone: tutorialGroupSchema,
  chapters: z.array(tutorialChapterSchema).min(1),
  transcript: z.array(z.string().min(1)).min(1),
  checklist: z.array(z.string().min(1)).min(1),
  traps: z.array(z.string().min(1)),
  scriptBeats: z.array(z.string().min(1)).min(1),
});

export const tutorialLessonRecordSchema = z.object({
  viewedAt: z.string().min(1),
  completedAt: z.string().min(1).optional(),
});

export const tutorialProgressSchema = z.object({
  lessons: z.record(z.string(), tutorialLessonRecordSchema),
  lastSlug: z.string().min(1).optional(),
  lastSource: tutorialSourceSchema.optional(),
});

export type TutorialKind = z.infer<typeof tutorialKindSchema>;
export type TutorialGroup = z.infer<typeof tutorialGroupSchema>;
export type TutorialSource = z.infer<typeof tutorialSourceSchema>;
export type TutorialChapter = z.infer<typeof tutorialChapterSchema>;
export type TutorialLesson = z.infer<typeof tutorialLessonSchema>;
export type TutorialLessonRecord = z.infer<typeof tutorialLessonRecordSchema>;
export type TutorialProgress = z.infer<typeof tutorialProgressSchema>;
