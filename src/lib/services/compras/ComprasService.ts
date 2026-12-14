import { BaseService } from "@/lib/services/base/BaseService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { purchaseInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class ComprasService extends BaseService {
  constructor() {
    super("ComprasService");
  }

  add(state: CostingState, raw: unknown): MutationResult {
    const input = purchaseInputSchema.parse({
      ...(typeof raw === "object" && raw !== null ? raw : {}),
      controlCurrency: state.controlCurrency,
    });
    return localCostingService.addPurchase(state, {
      supplier: input.supplier,
      invoiceCurrency: input.invoiceCurrency,
      exchangeRate: input.exchangeRate,
      rateSource: input.rateSource,
      lines: input.lines,
    });
  }
}

export const comprasService = new ComprasService();
