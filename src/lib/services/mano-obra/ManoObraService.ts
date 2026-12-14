import { BaseService } from "@/lib/services/base/BaseService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { summarizeLabor } from "@/lib/labor";
import { laborInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class ManoObraService extends BaseService {
  constructor() {
    super("ManoObraService");
  }

  summary(state: CostingState) {
    return summarizeLabor(state.laborRates);
  }

  add(state: CostingState, raw: unknown): MutationResult {
    const input = laborInputSchema.parse(raw);
    return localCostingService.addLaborRate(state, input);
  }

  remove(state: CostingState, id: string, reason?: string): MutationResult {
    const result = localCostingService.deleteLaborRate(state, id);
    return {
      ...result,
      events: result.events.map((e) => ({ ...e, reason: reason?.trim() || e.reason })),
    };
  }
}

export const manoObraService = new ManoObraService();
