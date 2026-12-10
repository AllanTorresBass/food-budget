/**
 * Costing formulas from Costear para Crecer / Aprende a Costear.
 * All money inputs are decimal numbers in the org control currency.
 * UI must not import these — use feature services / hooks for previews.
 */

export type { BaseUnit } from "@/types";

export function unitCost(packPrice: number, packQty: number): number {
  if (packQty <= 0) throw new Error("La cantidad del empaque debe ser mayor que cero");
  if (packPrice < 0) throw new Error("El precio no puede ser negativo");
  return packPrice / packQty;
}

export function yieldPercents(grossQty: number, usableQty: number) {
  if (grossQty <= 0) throw new Error("La cantidad bruta debe ser mayor que cero");
  if (usableQty < 0) throw new Error("La cantidad aprovechable no puede ser negativa");
  if (usableQty > grossQty) {
    throw new Error("La cantidad aprovechable no puede superar la cantidad bruta");
  }
  const rendimiento = (usableQty / grossQty) * 100;
  const merma = ((grossQty - usableQty) / grossQty) * 100;
  return { rendimiento, merma };
}

/** Costo por unidad aprovechable = costo de compra ÷ cantidad aprovechable */
export function usableUnitCost(purchaseCost: number, usableQty: number): number {
  if (usableQty <= 0) throw new Error("La cantidad aprovechable debe ser mayor que cero");
  return purchaseCost / usableQty;
}

export function recipeLineCost(unitCostValue: number, qtyUsed: number): number {
  if (qtyUsed < 0) throw new Error("La cantidad usada no puede ser negativa");
  return unitCostValue * qtyUsed;
}

export function portionCost(totalRecipeCost: number, portions: number): number {
  if (portions <= 0) throw new Error("Las porciones deben ser mayor que cero");
  return totalRecipeCost / portions;
}

/**
 * Precio con margen sobre venta.
 * Precio = costo ÷ (1 − margen)
 * No confundir con markup (recargo sobre costo).
 */
export function priceFromMargin(directCost: number, marginPct: number): number {
  const margin = marginPct / 100;
  if (margin < 0 || margin >= 1) {
    throw new Error("El margen debe estar entre 0% y 99.99%");
  }
  return directCost / (1 - margin);
}

/**
 * Precio cuando hay cargos % sobre la venta (comisión de canal, etc.).
 * Precio = costo ÷ (1 − margen − tasaVariable)
 */
export function priceFromMarginAndFees(
  directCost: number,
  marginPct: number,
  channelFeePct: number,
): number {
  const margin = marginPct / 100;
  const fee = channelFeePct / 100;
  const denom = 1 - margin - fee;
  if (denom <= 0) {
    throw new Error("La suma de margen y cargos de canal debe ser menor que 100%");
  }
  if (margin < 0 || fee < 0) {
    throw new Error("Margen y cargos no pueden ser negativos");
  }
  return directCost / denom;
}

export function contribution(netSale: number, variableCost: number): number {
  return netSale - variableCost;
}

/** COGS periódico = inventario inicial + compras netas − inventario final */
export function periodicCogs(
  openingInventory: number,
  netPurchases: number,
  closingInventory: number,
): number {
  return openingInventory + netPurchases - closingInventory;
}

export function foodCostPercent(foodCost: number, netFoodSales: number): number {
  if (netFoodSales <= 0) throw new Error("Las ventas netas deben ser mayores que cero");
  return (foodCost / netFoodSales) * 100;
}

export function consumptionVariance(actual: number, theoretical: number) {
  const qty = actual - theoretical;
  const pct = theoretical === 0 ? (actual === 0 ? 0 : Infinity) : (qty / theoretical) * 100;
  return { qty, pct };
}

export function varianceValue(qtyDiff: number, unitCostValue: number): number {
  return qtyDiff * unitCostValue;
}

/** Costo objetivo por hora productiva = remuneración ÷ horas productivas */
export function productiveHourCost(
  periodCompensation: number,
  productiveHours: number,
): number {
  if (productiveHours <= 0) throw new Error("Las horas productivas deben ser mayores que cero");
  return periodCompensation / productiveHours;
}

export function laborAllocation(hourCost: number, hours: number): number {
  if (hours < 0) throw new Error("Las horas no pueden ser negativas");
  return hourCost * hours;
}

export function markupPercent(price: number, cost: number): number {
  if (cost <= 0) throw new Error("El costo debe ser mayor que cero");
  return ((price - cost) / cost) * 100;
}

export function grossMarginPercent(netSale: number, cogs: number): number {
  if (netSale <= 0) throw new Error("La venta neta debe ser mayor que cero");
  return ((netSale - cogs) / netSale) * 100;
}

export function convertToControlCurrency(
  amount: number,
  rate: number,
): number {
  if (rate <= 0) throw new Error("La tasa de conversión debe ser mayor que cero");
  return amount * rate;
}

export function roundMoney(value: number, decimals = 4): number {
  const f = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * f) / f;
}
