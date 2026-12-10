import { BaseService } from "@/lib/services/base/BaseService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { roundMoney } from "@/lib/formulas";
import { indirectInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class GastosService extends BaseService {
  constructor() {
    super("GastosService");
  }

  total(state: CostingState) {
    return roundMoney(state.indirectExpenses.reduce((s, e) => s + e.amount, 0));
  }

  add(state: CostingState, raw: unknown): MutationResult {
    const input = indirectInputSchema.parse(raw);
    return localCostingService.addIndirect(state, input);
  }

  remove(state: CostingState, id: string, reason?: string): MutationResult {
    const result = localCostingService.deleteIndirect(state, id);
    return {
      ...result,
      events: result.events.map((e) => ({ ...e, reason: reason?.trim() || e.reason })),
    };
  }
}

export const gastosService = new GastosService();
