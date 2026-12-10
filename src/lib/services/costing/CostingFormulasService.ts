import { BaseService } from "@/lib/services/base/BaseService";
import {
  portionCost,
  priceFromMarginAndFees,
  recipeLineCost,
  roundMoney,
  unitCost,
  usableUnitCost,
  yieldPercents,
} from "@/lib/formulas";

/**
 * Thin service wrapper around pure costing formulas.
 * UI/hooks should prefer this (or formulas.ts) over reimplementing math.
 */
export class CostingFormulasService extends BaseService {
  constructor() {
    super("CostingFormulasService");
  }

  unitCost(packPrice: number, packQty: number) {
    return roundMoney(unitCost(packPrice, packQty));
  }

  yield(grossQty: number, usableQty: number, purchaseCost: number) {
    const y = yieldPercents(grossQty, usableQty);
    return {
      ...y,
      usableUnitCost: roundMoney(usableUnitCost(purchaseCost, usableQty)),
    };
  }

  lineCost(unit: number, qty: number) {
    return roundMoney(recipeLineCost(unit, qty));
  }

  portion(total: number, portions: number) {
    return roundMoney(portionCost(total, portions));
  }

  indicativePrice(directCost: number, marginPct: number, channelFeePct: number) {
    return roundMoney(priceFromMarginAndFees(directCost, marginPct, channelFeePct));
  }
}

export const costingFormulasService = new CostingFormulasService();
