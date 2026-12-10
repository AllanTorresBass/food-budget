import { foodCostPercent, roundMoney } from "./formulas";
import { summarizeStock, buildStock } from "./inventory";
import { saleRevenue, summarizeByChannel, summarizeByProduct } from "./sales";
import type { CostingState } from "@/types";

export type FoodCostSnapshot = {
  cogs: number;
  netSales: number;
  foodCostPct: number | null;
  contribution: number;
  stockValue: number;
  purchaseValue: number;
};

export function foodCostSnapshot(state: CostingState): FoodCostSnapshot {
  const rows = buildStock(state.ingredients, state.movements);
  const stock = summarizeStock(rows, state.movements);
  const netSales = roundMoney(state.sales.reduce((s, sale) => s + saleRevenue(sale), 0));
  const contribution = roundMoney(
    state.sales.reduce(
      (s, sale) => s + sale.lines.reduce((a, l) => a + l.contribution, 0),
      0,
    ),
  );
  let foodCostPct: number | null = null;
  if (netSales > 0) {
    try {
      foodCostPct = roundMoney(foodCostPercent(stock.cogs, netSales), 2);
    } catch {
      foodCostPct = null;
    }
  }
  return {
    cogs: stock.cogs,
    netSales,
    foodCostPct,
    contribution,
    stockValue: stock.stockValue,
    purchaseValue: stock.purchaseValue,
  };
}

export type ReplacementAlert = {
  ingredientId: string;
  name: string;
  catalogUnitCost: number;
  lastPurchaseUnitCost: number;
  changePct: number;
};

/** Flag ingredients whose last purchase unit cost moved > threshold vs catalog. */
export function replacementCostAlerts(
  state: CostingState,
  thresholdPct = 15,
): ReplacementAlert[] {
  const lastByIng = new Map<string, number>();
  const sorted = [...state.purchases].sort((a, b) => a.purchasedAt.localeCompare(b.purchasedAt));
  for (const p of sorted) {
    for (const line of p.lines) {
      if (line.qty > 0) {
        lastByIng.set(line.ingredientId, line.lineTotalControl / line.qty);
      }
    }
  }
  const alerts: ReplacementAlert[] = [];
  for (const ing of state.ingredients) {
    const last = lastByIng.get(ing.id);
    if (last == null || ing.unitCost <= 0) continue;
    const changePct = ((last - ing.unitCost) / ing.unitCost) * 100;
    if (Math.abs(changePct) >= thresholdPct) {
      alerts.push({
        ingredientId: ing.id,
        name: ing.name,
        catalogUnitCost: ing.unitCost,
        lastPurchaseUnitCost: roundMoney(last),
        changePct: roundMoney(changePct, 1),
      });
    }
  }
  return alerts.sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));
}

export function channelContribution(state: CostingState) {
  return summarizeByChannel(state.sales);
}

export function productContribution(state: CostingState) {
  return summarizeByProduct(state.sales);
}
