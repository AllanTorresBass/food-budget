import { BaseService } from "@/lib/services/base/BaseService";
import { buildStock, summarizeStock } from "@/lib/inventory";
import type { CostingState } from "@/types";

/** Read/derive service — inventory is computed from movements + catalog. */
export class InventarioService extends BaseService {
  constructor() {
    super("InventarioService");
  }

  stock(state: CostingState) {
    const rows = buildStock(state.ingredients, state.movements);
    const summary = summarizeStock(rows, state.movements);
    return { rows, summary, movements: state.movements };
  }
}

export const inventarioService = new InventarioService();
