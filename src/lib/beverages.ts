import { roundMoney } from "./formulas";

/** Standard pour sizes used in Costear para Crecer (bebidas). */
export const POUR_SIZES_ML = {
  jigger: 44.36,
  shot: 30,
  onza: 29.57,
  copa_vino: 150,
  copa_coctel: 90,
  botella_750: 750,
} as const;

export type PourKey = keyof typeof POUR_SIZES_ML;

export const POUR_LABELS: Record<PourKey, string> = {
  jigger: "Jigger (44,36 ml)",
  shot: "Shot (30 ml)",
  onza: "Onza (29,57 ml)",
  copa_vino: "Copa de vino (150 ml)",
  copa_coctel: "Copa cóctel (90 ml)",
  botella_750: "Botella 750 ml",
};

/** Cost for a pour given cost per ml (or per unit of volume). */
export function pourCost(costPerMl: number, ml: number): number {
  if (costPerMl < 0) throw new Error("El costo por ml no puede ser negativo");
  if (ml <= 0) throw new Error("Los ml de la porción deben ser mayores que cero");
  return roundMoney(costPerMl * ml);
}

/** Cost per ml from bottle pack price ÷ pack ml. */
export function costPerMlFromBottle(packPrice: number, packMl: number): number {
  if (packMl <= 0) throw new Error("Los ml del envase deben ser mayores que cero");
  if (packPrice < 0) throw new Error("El precio no puede ser negativo");
  return packPrice / packMl;
}

export function servingsFromBottle(packMl: number, pourMl: number): number {
  if (packMl <= 0 || pourMl <= 0) throw new Error("Cantidades deben ser mayores que cero");
  return roundMoney(packMl / pourMl, 2);
}
