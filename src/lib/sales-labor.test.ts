import { describe, expect, it } from "vitest";
import { costForMinutes, hourCostPreview, isDuplicateLabel, scheduleHours, summarizeLabor, validateLabor } from "./labor";
import {
  previewLine,
  suggestedPrice,
  summarizeByChannel,
  summarizeByProduct,
  summarizeSales,
  validateSale,
  variableUnitCostForSale,
} from "./sales";
import type { LaborRate, PriceScenario, SaleRecord } from "@/types";

function sale(channel: SaleRecord["channel"], lines: [string, number, number, number][]): SaleRecord {
  return {
    id: crypto.randomUUID(),
    soldAt: "2026-01-01T00:00:00.000Z",
    channel,
    lines: lines.map(([recipeId, units, price, cost]) => ({
      id: crypto.randomUUID(),
      recipeId,
      recipeVersion: 1,
      units,
      netUnitPrice: price,
      variableCostSnapshot: cost,
      contribution: (price - cost) * units,
    })),
  };
}

describe("sales helpers", () => {
  it("summarizes totals and margin", () => {
    const totals = summarizeSales([sale("mostrador", [["a", 2, 10, 4]]), sale("plataforma", [["b", 1, 5, 2]])]);
    expect(totals.revenue).toBe(25);
    expect(totals.contribution).toBe(15);
    expect(totals.units).toBe(3);
    expect(totals.marginPct).toBeCloseTo(60);
  });

  it("returns null margin with no revenue", () => {
    expect(summarizeSales([]).marginPct).toBeNull();
    expect(summarizeSales([sale("mostrador", [["a", 1, 0, 1]])]).marginPct).toBeNull();
  });

  it("ranks products by contribution and groups channels", () => {
    const sales = [sale("mostrador", [["a", 1, 10, 9], ["b", 1, 10, 2]]), sale("mostrador", [["a", 1, 10, 9]])];
    expect(summarizeByProduct(sales).map((p) => p.recipeId)).toEqual(["b", "a"]);
    expect(summarizeByChannel(sales)).toHaveLength(1);
  });

  it("previews negative contribution", () => {
    const p = previewLine(2, 3, 5);
    expect(p?.unitContribution).toBe(-2);
    expect(p?.contribution).toBe(-4);
    expect(previewLine(0, 3, 5)).toBeNull();
    expect(previewLine(1, -1, 5)).toBeNull();
  });

  it("prefers a scenario from the same channel", () => {
    const scenarios = [
      { recipeId: "a", channel: "plataforma", indicativePrice: 12 },
      { recipeId: "a", channel: "mostrador", indicativePrice: 9 },
    ] as PriceScenario[];
    expect(suggestedPrice(scenarios, "a", "mostrador")).toBe(9);
    expect(suggestedPrice(scenarios, "a", "evento")).toBe(12);
    expect(suggestedPrice(scenarios, "z", "mostrador")).toBeUndefined();
  });

  it("uses scenario direct cost (packaging+labor) for sale contribution", () => {
    const scenarios = [
      {
        recipeId: "a",
        channel: "mostrador",
        directCost: 3.5,
        indicativePrice: 6,
      },
      {
        recipeId: "a",
        channel: "plataforma",
        directCost: 4.2,
        indicativePrice: 8,
      },
    ] as PriceScenario[];
    expect(variableUnitCostForSale(scenarios, "a", "mostrador", 1)).toBe(3.5);
    expect(variableUnitCostForSale(scenarios, "a", "plataforma", 1)).toBe(4.2);
    expect(variableUnitCostForSale(scenarios, "a", "evento", 1)).toBe(3.5);
    expect(variableUnitCostForSale([], "a", "mostrador", 2.1)).toBe(2.1);
  });

  it("validates sale lines", () => {
    const bad = validateSale([{ key: "k", recipeId: "", units: "0", price: "" }]);
    expect(bad.lines.k).toMatchObject({ recipeId: expect.any(String), units: expect.any(String), price: expect.any(String) });
    expect(validateSale([{ key: "k", recipeId: "a", units: "2", price: "0" }]).lines).toEqual({});
    expect(validateSale([]).general).toBeTruthy();
  });
});

describe("labor helpers", () => {
  it("computes productive hours from a schedule", () => {
    expect(scheduleHours({ daysPerWeek: 5, hoursPerDay: 8, weeks: 4, productivePct: 50 })).toEqual({
      calendar: 160,
      productive: 80,
    });
    expect(scheduleHours({ daysPerWeek: 8, hoursPerDay: 8, weeks: 4, productivePct: 50 })).toBeNull();
    expect(scheduleHours({ daysPerWeek: 5, hoursPerDay: 8, weeks: 4, productivePct: 120 })).toBeNull();
  });

  it("previews hour cost without throwing", () => {
    expect(hourCostPreview(300, 100)).toBe(3);
    expect(hourCostPreview(300, 0)).toBeNull();
    expect(hourCostPreview(-1, 10)).toBeNull();
    expect(costForMinutes(6, 30)).toBe(3);
  });

  it("validates input and detects duplicates", () => {
    expect(validateLabor({ label: " ", compensation: "", hours: "0" })).toMatchObject({
      label: expect.any(String),
      compensation: expect.any(String),
      hours: expect.any(String),
    });
    expect(validateLabor({ label: "x", compensation: "0", hours: "10" })).toEqual({});
    const rates = [{ id: "1", label: "Dueño", periodCompensation: 1, productiveHours: 1, hourCost: 1 }] as LaborRate[];
    expect(isDuplicateLabel(rates, " dueño ")).toBe(true);
    expect(isDuplicateLabel(rates, "otro")).toBe(false);
  });

  it("summarizes rates", () => {
    const rates = [
      { id: "1", label: "A", periodCompensation: 100, productiveHours: 10, hourCost: 10 },
      { id: "2", label: "B", periodCompensation: 200, productiveHours: 10, hourCost: 20 },
    ] as LaborRate[];
    const s = summarizeLabor(rates);
    expect(s.highest?.label).toBe("B");
    expect(s.averageHourCost).toBe(15);
    expect(s.totalHours).toBe(20);
    expect(summarizeLabor([]).averageHourCost).toBeNull();
  });
});
