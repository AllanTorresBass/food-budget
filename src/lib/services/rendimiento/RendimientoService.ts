import { BaseService } from "@/lib/services/base/BaseService";
import { costingFormulasService } from "@/lib/services/costing/CostingFormulasService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { yieldInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class RendimientoService extends BaseService {
  constructor() {
    super("RendimientoService");
  }

  preview(grossQty: number, usableQty: number, purchaseCost: number) {
    return costingFormulasService.yield(grossQty, usableQty, purchaseCost);
  }

  add(state: CostingState, raw: unknown): MutationResult {
    const input = yieldInputSchema.parse(raw);
    return localCostingService.addYield(state, input);
  }
}

export const rendimientoService = new RendimientoService();
