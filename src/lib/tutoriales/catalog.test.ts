import { describe, expect, it } from "vitest";
import { tutorialLessonSchema } from "@/types/tutoriales";
import {
  JOURNEY_SEQUENCE,
  TUTORIAL_LESSONS,
  WALK_ORDER,
  continueSlug,
  getLessonByHref,
  getLessonBySlug,
  journeyOutline,
  neighborSlugs,
  walkPosition,
} from "./catalog";
import { parseVideoEmbed } from "./embed";

describe("tutorial catalog", () => {
  it("parses every lesson with Zod", () => {
    for (const lesson of TUTORIAL_LESSONS) {
      expect(tutorialLessonSchema.parse(lesson).slug).toBe(lesson.slug);
    }
  });

  it("has unique slugs and the planned journeys", () => {
    const slugs = TUTORIAL_LESSONS.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(JOURNEY_SEQUENCE).toEqual([
      "la-app",
      "fundamentos",
      "operacion",
      "analisis",
      "caso",
      "especialidades",
    ]);
    expect(TUTORIAL_LESSONS.filter((l) => l.kind === "module")).toHaveLength(16);
  });

  it("resolves modules and journeys by screen href", () => {
    expect(getLessonByHref("/recetas")?.slug).toBe("recetas");
    expect(getLessonByHref("/caso")?.slug).toBe("caso");
    expect(getLessonByHref("/no-existe")).toBeUndefined();
  });

  it("builds a continuous walk covering every catalog lesson", () => {
    expect(WALK_ORDER[0]).toBe("la-app");
    expect(new Set(WALK_ORDER).size).toBe(WALK_ORDER.length);
    expect(WALK_ORDER).toHaveLength(TUTORIAL_LESSONS.length);
    for (const lesson of TUTORIAL_LESSONS) {
      expect(WALK_ORDER).toContain(lesson.slug);
    }
  });

  it("walks neighbors inside a journey and bridges to the next", () => {
    expect(neighborSlugs("fundamentos")).toEqual({ prev: "inicio", next: "insumos" });
    expect(neighborSlugs("insumos")).toEqual({ prev: "fundamentos", next: "rendimiento" });
    expect(neighborSlugs("precio")).toEqual({ prev: "recetas", next: "operacion" });
    expect(neighborSlugs("inicio")).toEqual({ prev: "la-app", next: "fundamentos" });
    expect(neighborSlugs("la-app")).toEqual({ prev: undefined, next: "inicio" });
    expect(getLessonBySlug("precio")?.relatedHref).toBe("/precio");
  });

  it("places ejemplo after caso and ends at procesos", () => {
    expect(neighborSlugs("caso")).toEqual({ prev: "actividad", next: "ejemplo" });
    expect(neighborSlugs("ejemplo")).toEqual({ prev: "caso", next: "especialidades" });
    const last = WALK_ORDER[WALK_ORDER.length - 1];
    expect(last).toBe("procesos");
    expect(neighborSlugs("procesos")).toEqual({ prev: "bebidas", next: undefined });
  });

  it("reports walk position and journey outline", () => {
    const pos = walkPosition("insumos");
    expect(pos?.journeySlug).toBe("fundamentos");
    expect(pos?.label).toMatch(/^Lección \d+ de \d+ · Fundamentos$/);
    expect(journeyOutline("insumos").map((i) => i.slug)).toEqual([
      "fundamentos",
      "insumos",
      "rendimiento",
      "recetas",
      "precio",
    ]);
    expect(journeyOutline("ejemplo").map((i) => i.slug)).toEqual(["caso", "ejemplo"]);
  });

  it("continues to next after lastSlug or first unviewed", () => {
    expect(continueSlug({ lastSlug: "precio", lessons: {} })).toBe("operacion");
    expect(
      continueSlug({
        lessons: {
          "la-app": { viewedAt: "2026-01-01T00:00:00.000Z" },
        },
      }),
    ).toBe("inicio");
    expect(continueSlug({ lastSlug: "procesos", lessons: {} })).toBe("procesos");
  });
});

describe("parseVideoEmbed", () => {
  it("builds a privacy-enhanced YouTube embed", () => {
    const embed = parseVideoEmbed("https://www.youtube.com/watch?v=abc123XYZ_1");
    expect(embed).toEqual({
      kind: "youtube",
      id: "abc123XYZ_1",
      src: "https://www.youtube-nocookie.com/embed/abc123XYZ_1?rel=0&modestbranding=1",
    });
  });

  it("accepts app-relative MP4 paths with a sibling VTT", () => {
    expect(parseVideoEmbed("/tutoriales/recetas.mp4")).toEqual({
      kind: "file",
      src: "/tutoriales/recetas.mp4",
      captionsSrc: "/tutoriales/recetas.vtt",
    });
  });

  it("returns undefined for garbage", () => {
    expect(parseVideoEmbed("not a url")).toBeUndefined();
  });
});
