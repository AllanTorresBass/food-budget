import { describe, expect, it } from "vitest";
import {
  consumptionVariance,
  convertToControlCurrency,
  foodCostPercent,
  periodicCogs,
  portionCost,
  priceFromMargin,
  priceFromMarginAndFees,
  productiveHourCost,
  recipeLineCost,
  unitCost,
  usableUnitCost,
  yieldPercents,
} from "./formulas";

describe("unitCost", () => {
  it("calculates pack price / pack qty", () => {
    expect(unitCost(2, 1000)).toBe(0.002);
  });
  it("rejects zero qty", () => {
    expect(() => unitCost(2, 0)).toThrow();
  });
});

describe("yieldPercents", () => {
  it("matches potato example 1000→850", () => {
    const y = yieldPercents(1000, 850);
    expect(y.rendimiento).toBe(85);
    expect(y.merma).toBe(15);
  });
});

describe("usableUnitCost", () => {
  it("matches shrimp example", () => {
    expect(usableUnitCost(11.5, 700)).toBeCloseTo(0.01642857, 5);
  });
});

describe("recipe and portion", () => {
  it("pancake totals ~1.511 and ~0.252/portion", () => {
    const total =
      recipeLineCost(0.002, 300) +
      recipeLineCost(0.0015, 250) +
      recipeLineCost(0.25, 2) +
      recipeLineCost(0.0012, 30);
    expect(total).toBeCloseTo(1.511, 3);
    expect(portionCost(total, 6)).toBeCloseTo(0.251833, 4);
  });
});

describe("pricing", () => {
  it("margin 40% on $4 → $6.67", () => {
    expect(priceFromMargin(4, 40)).toBeCloseTo(6.6667, 3);
  });
  it("margin 60% on $4 → $10", () => {
    expect(priceFromMargin(4, 60)).toBe(10);
  });
  it("rejects margin+fee >= 100", () => {
    expect(() => priceFromMarginAndFees(4, 50, 50)).toThrow();
  });
  it("applies channel fee in denominator", () => {
    // cost 2.9, margin 40%, fee 20% → 2.9 / 0.4 = 7.25
    expect(priceFromMarginAndFees(2.9, 40, 20)).toBeCloseTo(7.25, 4);
  });
});

describe("cogs and food cost", () => {
  it("periodic cogs", () => {
    expect(periodicCogs(100, 50, 40)).toBe(110);
  });
  it("food cost %", () => {
    expect(foodCostPercent(30, 100)).toBe(30);
  });
});

describe("variance and labor", () => {
  it("burger meat variance 16.4 vs 15", () => {
    const v = consumptionVariance(16.4, 15);
    expect(v.qty).toBeCloseTo(1.4, 5);
    expect(v.pct).toBeCloseTo(9.333, 2);
  });
  it("productive hour cost", () => {
    expect(productiveHourCost(300, 100)).toBe(3);
  });
});

describe("fx", () => {
  it("converts with explicit rate", () => {
    expect(convertToControlCurrency(100, 36.5)).toBe(3650);
  });
});
