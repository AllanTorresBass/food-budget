import { describe, expect, it } from "vitest";
import { computeInsights, computeJourney, nextJourneyStep, recipeDrift } from "./insights";
import {
  emptyState,
  normalizeState,
  recostRecipe,
  repriceScenario,
  seedPancakeExample,
} from "./local-costing";

describe("insights", () => {
  it("flags a recipe as stale when an ingredient cost changes, then clears after recost", () => {
    const state = seedPancakeExample();
    expect(
      computeInsights(state).filter((i) => i.severity !== "info" && i.id !== "owner-labor-missing"),
    ).toHaveLength(0);

    const harina = state.ingredients[0];
    state.ingredients[0] = { ...harina, packPrice: harina.packPrice * 2, unitCost: harina.unitCost * 2 };

    const drift = recipeDrift(state.recipes[0], state.ingredients);
    expect(drift.staleLines).toBe(1);
    expect(drift.currentPortionCost).toBeGreaterThan(drift.storedPortionCost);
    expect(computeInsights(state).some((i) => i.action?.kind === "recost-recipe")).toBe(true);

    state.recipes[0] = recostRecipe(state.recipes[0], state.ingredients);
    expect(state.recipes[0].version).toBe(2);
    expect(computeInsights(state).some((i) => i.action?.kind === "recost-recipe")).toBe(false);
    expect(computeInsights(state).some((i) => i.action?.kind === "reprice")).toBe(true);

    state.prices[0] = repriceScenario(state.prices[0], state.recipes[0]);
    expect(computeInsights(state).some((i) => i.action)).toBe(false);
  });

  it("reports orphan recipe lines as critical", () => {
    const state = seedPancakeExample();
    state.ingredients = state.ingredients.slice(1);
    const [first] = computeInsights(state);
    expect(first.severity).toBe("critical");
  });

  it("walks the journey in order", () => {
    const state = emptyState();
    expect(nextJourneyStep(computeJourney(state))?.key).toBe("insumos");
    expect(nextJourneyStep(computeJourney(seedPancakeExample()))).toBeUndefined();
  });
});

describe("normalizeState", () => {
  it("rejects non-objects and drops malformed fields", () => {
    expect(() => normalizeState("nope")).toThrow();
    const s = normalizeState({ orgName: 5, ingredients: "x", controlCurrency: "EUR" });
    expect(s.orgName).toBe("Mi negocio");
    expect(s.ingredients).toEqual([]);
    expect(s.controlCurrency).toBe("USD");
    expect(s.events).toEqual([]);
  });
});
