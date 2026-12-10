import { BaseService } from "@/lib/services/base/BaseService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { orgInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class OrgService extends BaseService {
  constructor() {
    super("OrgService");
  }

  setOrg(state: CostingState, raw: unknown): MutationResult {
    const input = orgInputSchema.parse(raw);
    return localCostingService.setOrg(state, input.name, input.currency, input.model);
  }

  loadExample(state: CostingState): MutationResult {
    return localCostingService.loadExample(state);
  }

  resetAll(): MutationResult {
    return localCostingService.resetAll();
  }

  importJson(json: string): MutationResult {
    return localCostingService.importJson(json);
  }
}

export const orgService = new OrgService();
