import { afterEach, describe, expect, it } from "vitest";
import {
  TUTORIALES_STORAGE_KEY,
  TutorialesLocalService,
  emptyProgress,
} from "./TutorialesLocalService";

function memoryStorage() {
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    key(index: number) {
      return [...data.keys()][index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
  return storage;
}

describe("TutorialesLocalService", () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    Object.defineProperty(globalThis, "window", { value: originalWindow, configurable: true });
  });

  it("persists viewed and completed progress", () => {
    const storage = memoryStorage();
    Object.defineProperty(globalThis, "window", { value: { localStorage: storage }, configurable: true });
    const service = new TutorialesLocalService();
    const viewed = service.markViewed(emptyProgress(), "insumos", "contextual");
    expect(viewed.lessons.insumos?.viewedAt).toBeTruthy();
    expect(viewed.lastSource).toBe("contextual");
    const done = service.markCompleted(viewed, "insumos");
    expect(done.lessons.insumos?.completedAt).toBeTruthy();
    expect(JSON.parse(storage.getItem(TUTORIALES_STORAGE_KEY) ?? "{}").lastSlug).toBe("insumos");
    const stats = service.stats(done);
    expect(stats.viewed).toBe(1);
    expect(stats.completed).toBe(1);
    expect(stats.total).toBeGreaterThan(1);
  });

  it("falls back when localStorage JSON is corrupt", () => {
    const storage = memoryStorage();
    storage.setItem(TUTORIALES_STORAGE_KEY, "{not-json");
    Object.defineProperty(globalThis, "window", { value: { localStorage: storage }, configurable: true });
    const service = new TutorialesLocalService();
    expect(service.loadProgress()).toEqual(emptyProgress());
    expect(storage.getItem(`${TUTORIALES_STORAGE_KEY}:corrupt-backup`)).toBe("{not-json");
  });
});
