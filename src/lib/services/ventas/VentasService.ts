import { BaseService } from "@/lib/services/base/BaseService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { summarizeByChannel, summarizeByProduct, summarizeSales } from "@/lib/sales";
import { saleInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class VentasService extends BaseService {
  constructor() {
    super("VentasService");
  }

  totals(state: CostingState) {
    return {
      totals: summarizeSales(state.sales),
      byProduct: summarizeByProduct(state.sales),
      byChannel: summarizeByChannel(state.sales),
    };
  }

  add(state: CostingState, raw: unknown): MutationResult {
    const input = saleInputSchema.parse(raw);
    return localCostingService.addSale(state, input);
  }

  remove(state: CostingState, id: string, reason?: string): MutationResult {
    const result = localCostingService.deleteSale(state, id);
    return {
      ...result,
      events: result.events.map((e) => ({
        ...e,
        reason: reason?.trim() || e.reason || "Venta anulada",
      })),
    };
  }
}

export const ventasService = new VentasService();
