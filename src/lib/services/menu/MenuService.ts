import { BaseService } from "@/lib/services/base/BaseService";
import { summarizeByProduct } from "@/lib/sales";
import type { CostingState } from "@/types";

export type MenuQuadrant = "estrella" | "caballo" | "puzzle" | "perro";

export type MenuRow = {
  recipeId: string;
  name: string;
  units: number;
  contribution: number;
  contributionPerUnit: number;
  quadrant: MenuQuadrant;
};

/** Read-model: popularity × contribution matrix (M07). */
export class MenuService extends BaseService {
  constructor() {
    super("MenuService");
  }

  matrix(state: CostingState): MenuRow[] {
    const byProduct = summarizeByProduct(state.sales);
    if (byProduct.length === 0) return [];

    const units = byProduct.map((p) => p.units);
    const contribs = byProduct.map((p) => p.contribution);
    const medianUnits = median(units);
    const medianContrib = median(contribs);

    return byProduct.map((p) => {
      const recipe = state.recipes.find((r) => r.id === p.recipeId);
      const highVol = p.units >= medianUnits;
      const highContrib = p.contribution >= medianContrib;
      let quadrant: MenuQuadrant = "perro";
      if (highVol && highContrib) quadrant = "estrella";
      else if (highVol && !highContrib) quadrant = "caballo";
      else if (!highVol && highContrib) quadrant = "puzzle";
      return {
        recipeId: p.recipeId,
        name: recipe?.name ?? p.recipeId,
        units: p.units,
        contribution: p.contribution,
        contributionPerUnit: p.units > 0 ? p.contribution / p.units : 0,
        quadrant,
      };
    });
  }
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1]! + sorted[mid]!) / 2;
  }
  return sorted[mid]!;
}

export const menuService = new MenuService();
