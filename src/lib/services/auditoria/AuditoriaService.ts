import { BaseService } from "@/lib/services/base/BaseService";
import { costingFormulasService } from "@/lib/services/costing/CostingFormulasService";
import { localCostingService } from "@/lib/services/costing/LocalCostingService";
import type { MutationResult } from "@/lib/services/costing/mutation";
import { consumptionVariance, varianceValue } from "@/lib/formulas";
import { varianceInputSchema } from "@/types";
import type { CostingState } from "@/types";

export class AuditoriaService extends BaseService {
  constructor() {
    super("AuditoriaService");
  }

  previewVariance(theoreticalQty: number, actualQty: number, unitCost: number) {
    const { qty, pct } = consumptionVariance(actualQty, theoreticalQty);
    return {
      qtyDiff: qty,
      pctDiff: pct,
      valueDiff: varianceValue(qty, unitCost),
    };
  }

  /** Kept for formula service symmetry / future cloud path. */
  indicativeFromCost(directCost: number, marginPct: number, feePct: number) {
    return costingFormulasService.indicativePrice(directCost, marginPct, feePct);
  }

  add(state: CostingState, raw: unknown): MutationResult {
    const input = varianceInputSchema.parse(raw);
    return localCostingService.addVariance(state, {
      ...input,
      rootCause: input.rootCause,
    });
  }
}

export const auditoriaService = new AuditoriaService();
