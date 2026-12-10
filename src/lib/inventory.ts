import { periodicCogs, roundMoney } from "./formulas";
import type { Ingredient, InventoryMovement, MovementType } from "@/types";

export type MovementDirection = "in" | "out" | "adjust";

export const MOVEMENT_META: Record<MovementType, { label: string; direction: MovementDirection }> = {
  purchase: { label: "Compra", direction: "in" },
  transfer_in: { label: "Transferencia recibida", direction: "in" },
  sale_consume: { label: "Consumo por venta", direction: "out" },
  courtesy: { label: "Cortesía", direction: "out" },
  waste: { label: "Desperdicio", direction: "out" },
  transfer_out: { label: "Transferencia enviada", direction: "out" },
  internal_use: { label: "Uso interno", direction: "out" },
  adjustment: { label: "Ajuste", direction: "adjust" },
};

export const MOVEMENT_TYPES = Object.keys(MOVEMENT_META) as MovementType[];

export function roundQty(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

/** Positive when stock grows, negative when it shrinks. Adjustments carry their own sign. */
export function signedQty(m: Pick<InventoryMovement, "type" | "qty">): number {
  const { direction } = MOVEMENT_META[m.type];
  if (direction === "in") return m.qty;
  if (direction === "out") return -m.qty;
  return m.qty;
}

export type StockStatus = "ok" | "empty" | "negative" | "untracked";

export type StockRow = {
  ingredient: Ingredient;
  entries: number;
  exits: number;
  onHand: number;
  /** Stock valued at the ingredient's current unit cost; never below zero. */
  value: number;
  movements: number;
  lastMovementAt?: string;
  status: StockStatus;
};

export function buildStock(ingredients: Ingredient[], movements: InventoryMovement[]): StockRow[] {
  const byIngredient = new Map<string, InventoryMovement[]>();
  for (const m of movements) {
    const list = byIngredient.get(m.ingredientId);
    if (list) list.push(m);
    else byIngredient.set(m.ingredientId, [m]);
  }
  return ingredients.map((ingredient) => {
    const moves = byIngredient.get(ingredient.id) ?? [];
    let entries = 0;
    let exits = 0;
    let lastMovementAt: string | undefined;
    for (const m of moves) {
      const delta = signedQty(m);
      if (delta >= 0) entries += delta;
      else exits += -delta;
      if (!lastMovementAt || m.occurredAt > lastMovementAt) lastMovementAt = m.occurredAt;
    }
    const onHand = roundQty(entries - exits);
    const status: StockStatus =
      moves.length === 0 ? "untracked" : onHand < 0 ? "negative" : onHand === 0 ? "empty" : "ok";
    return {
      ingredient,
      entries: roundQty(entries),
      exits: roundQty(exits),
      onHand,
      value: roundMoney(Math.max(0, onHand) * ingredient.unitCost),
      movements: moves.length,
      lastMovementAt,
      status,
    };
  });
}

export type StockSummary = {
  purchaseValue: number;
  stockValue: number;
  cogs: number;
  negativeCount: number;
  untrackedCount: number;
};

export function summarizeStock(rows: StockRow[], movements: InventoryMovement[]): StockSummary {
  const purchaseValue = roundMoney(
    movements.filter((m) => m.type === "purchase").reduce((s, m) => s + m.qty * m.unitCostSnapshot, 0),
  );
  const stockValue = roundMoney(rows.reduce((s, r) => s + r.value, 0));
  return {
    purchaseValue,
    stockValue,
    cogs: roundMoney(periodicCogs(0, purchaseValue, stockValue)),
    negativeCount: rows.filter((r) => r.status === "negative").length,
    untrackedCount: rows.filter((r) => r.status === "untracked").length,
  };
}
