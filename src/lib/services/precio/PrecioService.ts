import { BaseService } from "@/lib/services/base/BaseService";
import { costingFormulasService } from "@/lib/services/costing/CostingFormulasService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { priceInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class PrecioService extends BaseService {
  constructor() {
    super("PrecioService");
  }

  previewIndicative(directCost: number, marginPct: number, channelFeePct: number) {
    return costingFormulasService.indicativePrice(directCost, marginPct, channelFeePct);
  }

  save(state: CostingState, raw: unknown): MutationResult {
    const input = priceInputSchema.parse(raw);
    return localCostingService.savePrice(state, input);
  }

  reprice(state: CostingState, scenarioId: string, reason?: string): MutationResult {
    const result = localCostingService.repriceScenario(state, scenarioId);
    return {
      ...result,
      events: result.events.map((e) => ({
        ...e,
        reason: reason?.trim() || e.reason || "La receta cambió de costo",
      })),
    };
  }
}

export const precioService = new PrecioService();
