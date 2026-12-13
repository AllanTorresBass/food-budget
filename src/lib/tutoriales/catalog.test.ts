import { describe, expect, it } from "vitest";
import { tutorialLessonSchema } from "@/types/tutoriales";
import {
  JOURNEY_SEQUENCE,
  TUTORIAL_LESSONS,
  getLessonByHref,
  getLessonBySlug,
  neighborSlugs,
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

  it("walks neighbors inside a journey", () => {
    expect(neighborSlugs("fundamentos")).toEqual({ prev: "la-app", next: "insumos" });
    expect(neighborSlugs("insumos")).toEqual({ prev: "fundamentos", next: "rendimiento" });
    expect(neighborSlugs("precio").next).toBeUndefined();
    expect(getLessonBySlug("precio")?.relatedHref).toBe("/precio");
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

