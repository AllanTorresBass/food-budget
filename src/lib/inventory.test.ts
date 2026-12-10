import { describe, expect, it } from "vitest";
import { buildStock, signedQty, summarizeStock } from "./inventory";
import { lineImpact, recentRates, toBsPerUsd, toStoredRate, validateDraft } from "./purchases";
import { emptyState, seedPancakeExample } from "./local-costing";
import type { InventoryMovement } from "@/types";

function move(
  ingredientId: string,
  type: InventoryMovement["type"],
  qty: number,
  unitCostSnapshot = 0.01,
  occurredAt = "2026-01-01T00:00:00.000Z",
): InventoryMovement {
  return { id: crypto.randomUUID(), ingredientId, type, qty, unitCostSnapshot, occurredAt };
}

describe("inventory", () => {
  it("signs movements by direction", () => {
    expect(signedQty({ type: "purchase", qty: 5 })).toBe(5);
    expect(signedQty({ type: "waste", qty: 2 })).toBe(-2);
    expect(signedQty({ type: "adjustment", qty: -3 })).toBe(-3);
  });

  it("computes balance without floating point drift and flags negatives", () => {
    const state = seedPancakeExample();
    const [a, b] = state.ingredients;
    const rows = buildStock(state.ingredients, [
      move(a.id, "purchase", 0.1),
      move(a.id, "purchase", 0.2),
      move(a.id, "sale_consume", 0.3),
      move(b.id, "purchase", 1),
      move(b.id, "waste", 4),
    ]);
    const rowA = rows.find((r) => r.ingredient.id === a.id)!;
    const rowB = rows.find((r) => r.ingredient.id === b.id)!;
    expect(rowA.onHand).toBe(0);
    expect(rowA.status).toBe("empty");
    expect(rowB.onHand).toBe(-3);
    expect(rowB.status).toBe("negative");
    expect(rowB.value).toBe(0);
    expect(summarizeStock(rows, []).negativeCount).toBe(1);
  });

  it("marks ingredients without movements as untracked", () => {
    const state = seedPancakeExample();
    const rows = buildStock(state.ingredients, []);
    expect(rows.every((r) => r.status === "untracked")).toBe(true);
  });
});

describe("purchases", () => {
  it("converts between the natural Bs/USD rate and the stored multiplier", () => {
    expect(toStoredRate("VES", "USD", 40)).toBeCloseTo(0.025);
    expect(toStoredRate("USD", "VES", 40)).toBe(40);
    expect(toStoredRate("USD", "USD", 40)).toBe(1);
    expect(toBsPerUsd("VES", "USD", 0.025)).toBeCloseTo(40);
    expect(toBsPerUsd("USD", "USD", 1)).toBeNull();
  });

  it("rejects duplicate ingredients and missing amounts", () => {
    const issues = validateDraft({
      invoice: "USD",
      control: "USD",
      rate: "1",
      lines: [
        { key: "a", ingredientId: "x", qty: "10", total: "5" },
        { key: "b", ingredientId: "x", qty: "0", total: "" },
      ],
    });
    expect(issues.lines.a).toBeUndefined();
    expect(issues.lines.b?.ingredientId).toMatch(/Ya está/);
    expect(issues.lines.b?.qty).toBeDefined();
    expect(issues.lines.b?.total).toBeDefined();
  });

  it("requires a rate only when currencies differ", () => {
    const base = { control: "USD" as const, lines: [] };
    expect(validateDraft({ ...base, invoice: "USD", rate: "" }).rate).toBeUndefined();
    expect(validateDraft({ ...base, invoice: "VES", rate: "" }).rate).toBeDefined();
  });

  it("previews the unit cost change a purchase will cause", () => {
    const state = seedPancakeExample();
    const ing = state.ingredients[0];
    const impact = lineImpact(
      state,
      { key: "k", ingredientId: ing.id, qty: "1000", total: String(ing.unitCost * 1000 * 2) },
      1,
    );
    expect(impact).not.toBeNull();
    expect(impact!.deltaPct).toBeCloseTo(100, 0);
  });

  it("returns no impact for empty or invalid lines", () => {
    const state = emptyState();
    expect(lineImpact(state, { key: "k", ingredientId: "", qty: "", total: "" }, 1)).toBeNull();
  });

  it("lists distinct recent rates newest first", () => {
    const purchase = (rate: number, source: string, at: string) => ({
      id: at,
      purchasedAt: at,
      invoiceCurrency: "VES" as const,
      exchangeRate: rate,
      rateSource: source,
      lines: [],
    });
    const out = recentRates(
      [purchase(1 / 40, "BCV", "2026-02-02"), purchase(1 / 40, "BCV", "2026-02-01"), purchase(1 / 38, "Calle", "2026-01-01")],
      "USD",
    );
    expect(out.map((r) => r.bsPerUsd)).toEqual([40, 38]);
  });
});
