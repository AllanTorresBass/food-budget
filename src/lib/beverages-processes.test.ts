import { describe, expect, it } from "vitest";
import {
  POUR_SIZES_ML,
  costPerMlFromBottle,
  pourCost,
  servingsFromBottle,
} from "./beverages";
import { processChain } from "./processes";
import { foodCostPercent, priceFromMarginAndFees } from "./formulas";

describe("beverages", () => {
  it("costs a jigger from bottle price", () => {
    const perMl = costPerMlFromBottle(12, 750);
    expect(perMl).toBeCloseTo(0.016, 3);
    expect(pourCost(perMl, POUR_SIZES_ML.jigger)).toBeCloseTo(0.7098, 3);
    expect(servingsFromBottle(750, POUR_SIZES_ML.jigger)).toBeCloseTo(16.91, 1);
  });
});

describe("process chain", () => {
  it("applies purchase cost once to final usable", () => {
    const result = processChain(
      [
        { label: "limpieza", inputQty: 1000, outputQty: 800 },
        { label: "coccion", inputQty: 800, outputQty: 600 },
      ],
      10,
    );
    expect(result.cumulativeRendimientoPct).toBe(60);
    expect(result.cumulativeMermaPct).toBe(40);
    expect(result.finalUsableUnitCost).toBeCloseTo(0.0167, 4);
    expect(result.stages).toHaveLength(2);
  });

  it("rejects mismatched stage inputs", () => {
    expect(() =>
      processChain(
        [
          { label: "a", inputQty: 100, outputQty: 80 },
          { label: "b", inputQty: 70, outputQty: 50 },
        ],
        5,
      ),
    ).toThrow(/etapa anterior/);
  });
});

describe("channel price formula", () => {
  it("puts fees in the denominator", () => {
    // cost 4, margin 40%, fee 20% → 4 / (1 - 0.4 - 0.2) = 10
    expect(priceFromMarginAndFees(4, 40, 20)).toBe(10);
  });
});

describe("food cost %", () => {
  it("computes COGS over sales", () => {
    expect(foodCostPercent(30, 100)).toBe(30);
  });
});
