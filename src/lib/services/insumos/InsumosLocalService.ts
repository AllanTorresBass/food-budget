import { BaseService } from "@/lib/services/base/BaseService";
import { costingFormulasService } from "@/lib/services/costing/CostingFormulasService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { ingredientInputSchema, type IngredientInput } from "@/types";
import type { CostingState, Ingredient } from "@/types";

export class InsumosLocalService extends BaseService {
  constructor() {
    super("InsumosLocalService");
  }

  previewUnitCost(packPrice: number, packQty: number) {
    return costingFormulasService.unitCost(packPrice, packQty);
  }

  upsert(state: CostingState, raw: unknown): MutationResult<Ingredient> {
    const input: IngredientInput = ingredientInputSchema.parse(raw);
    const payload: Omit<Ingredient, "id" | "unitCost"> & { id?: string } = {
      id: input.id,
      name: input.name,
      baseUnit: input.baseUnit,
      packQty: input.packQty,
      packPrice: input.packPrice,
      currency: input.currency,
      notes: input.notes,
      useYieldAdjustedCost: input.useYieldAdjustedCost,
      usableUnitCost: input.usableUnitCost,
    };
    return localCostingService.upsertIngredient(state, payload);
  }

  remove(state: CostingState, id: string, reason?: string): MutationResult {
    const result = localCostingService.deleteIngredient(state, id);
    if (reason?.trim()) {
      return {
        ...result,
        events: result.events.map((e) => ({ ...e, reason: reason.trim() })),
      };
    }
    return result;
  }
}

export const insumosLocalService = new InsumosLocalService();
