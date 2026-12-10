import { describe, expect, it } from "vitest";
import { ensureEventReason, REASON_REQUIRED_ACTIONS } from "./CostingPort";

describe("CostingPort activity reasons", () => {
  it("requires reason on high-impact actions", () => {
    expect(REASON_REQUIRED_ACTIONS.has("system.reset")).toBe(true);
    expect(ensureEventReason("system.reset")).toBe("Sin motivo indicado");
    expect(ensureEventReason("system.reset", " limpieza ")).toBe("limpieza");
  });

  it("leaves optional reasons alone for routine creates", () => {
    expect(ensureEventReason("ingredient.created")).toBeUndefined();
    expect(ensureEventReason("ingredient.created", "alta")).toBe("alta");
  });
});
