"use client";

import {
  portionCost,
  priceFromMarginAndFees,
  recipeLineCost,
  roundMoney,
  unitCost,
  usableUnitCost,
  yieldPercents,
} from "./formulas";
import type {
  CostingState,
  Ingredient,
  PriceScenario,
  RecipeFixed,
  RecipeLine,
  SalesChannel,
  YieldMeasurement,
} from "@/types";

export type {
  BusinessModel,
  CostingState,
  Currency,
  Ingredient,
  InventoryMovement,
  LaborRate,
  PriceScenario,
  Purchase,
  RecipeFixed,
  RecipeLine,
  SaleRecord,
  SalesChannel,
  YieldMeasurement,
  YieldStage,
  CostVariance,
} from "@/types";

const STORAGE_KEY = "food-budget:v1";

export function emptyState(): CostingState {
  return {
    orgName: "Mi negocio",
    controlCurrency: "USD",
    businessModel: "casa",
    ingredients: [],
    yields: [],
    recipes: [],
    prices: [],
    purchases: [],
    movements: [],
    laborRates: [],
    sales: [],
    variances: [],
    indirectExpenses: [],
    events: [],
  };
}

const ARRAY_KEYS = [
  "ingredients",
  "yields",
  "recipes",
  "prices",
  "purchases",
  "movements",
  "laborRates",
  "sales",
  "variances",
  "indirectExpenses",
  "events",
] as const;

/** Merges untrusted JSON over the empty state, keeping only well-typed top-level fields. */
export function normalizeState(raw: unknown): CostingState {
  const base = emptyState();
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Formato de datos inválido");
  }
  const input = raw as Record<string, unknown>;
  const next: CostingState = { ...base };
  if (typeof input.orgName === "string") next.orgName = input.orgName;
  if (input.controlCurrency === "USD" || input.controlCurrency === "VES") {
    next.controlCurrency = input.controlCurrency;
  }
  if (typeof input.businessModel === "string") {
    next.businessModel = input.businessModel as CostingState["businessModel"];
  }
  for (const key of ARRAY_KEYS) {
    const value = input[key];
    if (Array.isArray(value)) (next[key] as unknown[]) = value;
  }
  // Backfill activity.actor for events saved before who/why remediation.
  next.events = next.events.map((event) => {
    const row = event as CostingState["events"][number] & { actor?: string };
    return row.actor ? row : { ...row, actor: "local-user" };
  });
  return next;
}

export function loadState(): CostingState {
  if (typeof window === "undefined") return emptyState();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();
  try {
    return normalizeState(JSON.parse(raw));
  } catch {
    // Keep the unreadable payload so it can be recovered manually, then start clean.
    localStorage.setItem(`${STORAGE_KEY}:corrupt-backup`, raw);
    return emptyState();
  }
}

export function saveState(state: CostingState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function id() {
  return crypto.randomUUID();
}

export function createIngredient(
  input: Omit<Ingredient, "id" | "unitCost"> & { unitCost?: number },
): Ingredient {
  const uc = roundMoney(unitCost(input.packPrice, input.packQty));
  return {
    ...input,
    id: id(),
    unitCost: uc,
    useYieldAdjustedCost: input.useYieldAdjustedCost ?? false,
  };
}

export function createYield(
  input: Omit<
    YieldMeasurement,
    "id" | "mermaPct" | "rendimientoPct" | "usableUnitCost" | "measuredAt"
  >,
): YieldMeasurement {
  const { merma, rendimiento } = yieldPercents(input.grossQty, input.usableQty);
  const uuc = roundMoney(usableUnitCost(input.purchaseCost, input.usableQty));
  return {
    ...input,
    id: id(),
    mermaPct: roundMoney(merma, 2),
    rendimientoPct: roundMoney(rendimiento, 2),
    usableUnitCost: uuc,
    measuredAt: new Date().toISOString(),
  };
}

export function effectiveIngredientCost(ing: Ingredient): number {
  if (ing.useYieldAdjustedCost && ing.usableUnitCost != null) {
    return ing.usableUnitCost;
  }
  return ing.unitCost;
}

export function buildRecipe(
  name: string,
  portions: number,
  linesInput: { ingredientId: string; qtyUsed: number }[],
  ingredients: Ingredient[],
): RecipeFixed {
  if (portions <= 0) throw new Error("Las porciones deben ser mayor que cero");
  const lines: RecipeLine[] = linesInput.map((line) => {
    const ing = ingredients.find((i) => i.id === line.ingredientId);
    if (!ing) throw new Error("Ingrediente no encontrado — selecciona desde el catálogo");
    const uc = effectiveIngredientCost(ing);
    const lc = roundMoney(recipeLineCost(uc, line.qtyUsed));
    return {
      id: id(),
      ingredientId: line.ingredientId,
      qtyUsed: line.qtyUsed,
      unitCostSnapshot: uc,
      lineCost: lc,
    };
  });
  const total = roundMoney(lines.reduce((s, l) => s + l.lineCost, 0));
  return {
    id: id(),
    name,
    portions,
    lines,
    totalCost: total,
    portionCost: roundMoney(portionCost(total, portions)),
    version: 1,
  };
}

/** Rebuilds a recipe with current ingredient costs, keeping its id and bumping the version. */
export function recostRecipe(recipe: RecipeFixed, ingredients: Ingredient[]): RecipeFixed {
  const rebuilt = buildRecipe(
    recipe.name,
    recipe.portions,
    recipe.lines.map((l) => ({ ingredientId: l.ingredientId, qtyUsed: l.qtyUsed })),
    ingredients,
  );
  return {
    ...rebuilt,
    id: recipe.id,
    version: recipe.version + 1,
    notes: recipe.notes,
    processSteps: recipe.processSteps,
  };
}

/** Rebuilds a price scenario from its stored inputs against the recipe's current portion cost. */
export function repriceScenario(scenario: PriceScenario, recipe: RecipeFixed): PriceScenario {
  const rebuilt = buildPriceScenario({
    recipeId: scenario.recipeId,
    name: scenario.name,
    portionIngredientCost: recipe.portionCost,
    packagingPerPortion: scenario.packagingPerPortion,
    otherDirectPerPortion: scenario.otherDirectPerPortion,
    laborPerPortion: scenario.laborPerPortion,
    targetMarginPct: scenario.targetMarginPct,
    channel: scenario.channel,
    channelFeePct: scenario.channelFeePct,
  });
  return { ...rebuilt, id: scenario.id };
}

export function buildPriceScenario(input: {
  recipeId: string;
  name?: string;
  portionIngredientCost: number;
  packagingPerPortion: number;
  otherDirectPerPortion: number;
  laborPerPortion: number;
  targetMarginPct: number;
  channel: SalesChannel;
  channelFeePct: number;
}): PriceScenario {
  const direct = roundMoney(
    input.portionIngredientCost +
      input.packagingPerPortion +
      input.otherDirectPerPortion +
      input.laborPerPortion,
  );
  const price = roundMoney(
    priceFromMarginAndFees(direct, input.targetMarginPct, input.channelFeePct),
  );
  return {
    id: id(),
    recipeId: input.recipeId,
    name: input.name ?? "Base",
    packagingPerPortion: input.packagingPerPortion,
    otherDirectPerPortion: input.otherDirectPerPortion,
    laborPerPortion: input.laborPerPortion,
    targetMarginPct: input.targetMarginPct,
    channel: input.channel,
    channelFeePct: input.channelFeePct,
    directCost: direct,
    indicativePrice: price,
    contribution: roundMoney(price - direct),
  };
}

/** Pancake example from Aprende a Costear */
export function seedPancakeExample(): CostingState {
  const state = emptyState();
  state.orgName = "Ejemplo — mezcla para panquecas";
  const harina = createIngredient({
    name: "Harina",
    baseUnit: "g",
    packQty: 1000,
    packPrice: 2,
    currency: "USD",
    notes: "Bolsa de 1 kg",
    useYieldAdjustedCost: false,
  });
  const leche = createIngredient({
    name: "Leche",
    baseUnit: "ml",
    packQty: 1000,
    packPrice: 1.5,
    currency: "USD",
    useYieldAdjustedCost: false,
  });
  const huevo = createIngredient({
    name: "Huevo",
    baseUnit: "unit",
    packQty: 12,
    packPrice: 3,
    currency: "USD",
    useYieldAdjustedCost: false,
  });
  const azucar = createIngredient({
    name: "Azúcar",
    baseUnit: "g",
    packQty: 1000,
    packPrice: 1.2,
    currency: "USD",
    useYieldAdjustedCost: false,
  });
  state.ingredients = [harina, leche, huevo, azucar];
  const recipe = buildRecipe(
    "Mezcla para panquecas",
    6,
    [
      { ingredientId: harina.id, qtyUsed: 300 },
      { ingredientId: leche.id, qtyUsed: 250 },
      { ingredientId: huevo.id, qtyUsed: 2 },
      { ingredientId: azucar.id, qtyUsed: 30 },
    ],
    state.ingredients,
  );
  state.recipes = [recipe];
  state.prices = [
    buildPriceScenario({
      recipeId: recipe.id,
      portionIngredientCost: recipe.portionCost,
      packagingPerPortion: 0.05,
      otherDirectPerPortion: 0,
      laborPerPortion: 0,
      targetMarginPct: 40,
      channel: "mostrador",
      channelFeePct: 0,
    }),
  ];
  return state;
}
