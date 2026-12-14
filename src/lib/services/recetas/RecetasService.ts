import { BaseService } from "@/lib/services/base/BaseService";
import { costingFormulasService } from "@/lib/services/costing/CostingFormulasService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { recipeInputSchema } from "@/types";
import type { CostingState, RecipeFixed } from "@/types";

export class RecetasService extends BaseService {
  constructor() {
    super("RecetasService");
  }

  previewLineCost(unitCost: number, qtyUsed: number) {
    return costingFormulasService.lineCost(unitCost, qtyUsed);
  }

  previewPortion(total: number, portions: number) {
    return costingFormulasService.portion(total, portions);
  }

  save(state: CostingState, raw: unknown): MutationResult<RecipeFixed> {
    const input = recipeInputSchema.parse(raw);
    return localCostingService.saveRecipe(state, input);
  }

  remove(state: CostingState, id: string, reason?: string): MutationResult {
    const result = localCostingService.deleteRecipe(state, id);
    return {
      ...result,
      events: result.events.map((e) => ({ ...e, reason: reason?.trim() || e.reason })),
    };
  }

  recost(state: CostingState, id: string, reason?: string): MutationResult {
    const result = localCostingService.recostRecipe(state, id);
    return {
      ...result,
      events: result.events.map((e) => ({
        ...e,
        reason: reason?.trim() || e.reason || "Un insumo cambió de costo",
      })),
    };
  }
}

export const recetasService = new RecetasService();
