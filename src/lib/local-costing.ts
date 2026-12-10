"use client";

import {
  portionCost,
  priceFromMarginAndFees,
  recipeLineCost,
  roundMoney,
  unitCost,
  usableUnitCost,
  yieldPercents,
  type BaseUnit,
} from "./formulas";

const STORAGE_KEY = "food-budget:v1";

export type Currency = "USD" | "VES";
export type YieldStage =
  | "limpieza"
  | "pelado"
  | "deshuesado"
  | "porcionado"
  | "coccion"
  | "otro";
export type SalesChannel =
  | "mostrador"
  | "delivery_propio"
  | "plataforma"
  | "retiro"
  | "evento"
  | "otro";

export type Ingredient = {
  id: string;
  name: string;
  baseUnit: BaseUnit;
  packQty: number;
  packPrice: number;
  currency: Currency;
  unitCost: number;
  notes?: string;
  useYieldAdjustedCost: boolean;
  usableUnitCost?: number;
};

export type YieldMeasurement = {
  id: string;
  ingredientId: string;
  stage: YieldStage;
  grossQty: number;
  usableQty: number;
  mermaPct: number;
  rendimientoPct: number;
  purchaseCost: number;
  usableUnitCost: number;
  notes?: string;
  measuredAt: string;
};

export type RecipeLine = {
  id: string;
  ingredientId: string;
  qtyUsed: number;
  unitCostSnapshot: number;
  lineCost: number;
};

export type RecipeFixed = {
  id: string;
  name: string;
  portions: number;
  lines: RecipeLine[];
  totalCost: number;
  portionCost: number;
  notes?: string;
  version: number;
};

export type PriceScenario = {
  id: string;
  recipeId: string;
  name: string;
  packagingPerPortion: number;
  otherDirectPerPortion: number;
  laborPerPortion: number;
  targetMarginPct: number;
  channel: SalesChannel;
  channelFeePct: number;
  directCost: number;
  indicativePrice: number;
  contribution: number;
};

export type Purchase = {
  id: string;
  purchasedAt: string;
  supplier?: string;
  invoiceCurrency: Currency;
  exchangeRate: number;
  rateSource?: string;
  lines: {
    id: string;
    ingredientId: string;
    qty: number;
    unitPriceOriginal: number;
    lineTotalOriginal: number;
    lineTotalControl: number;
  }[];
};

export type InventoryMovement = {
  id: string;
  ingredientId: string;
  type:
    | "purchase"
    | "sale_consume"
    | "courtesy"
    | "waste"
    | "transfer_in"
    | "transfer_out"
    | "adjustment"
    | "internal_use";
  qty: number;
  unitCostSnapshot: number;
  occurredAt: string;
  notes?: string;
};

export type LaborRate = {
  id: string;
  label: string;
  periodCompensation: number;
  productiveHours: number;
  hourCost: number;
};

export type SaleRecord = {
  id: string;
  soldAt: string;
  channel: SalesChannel;
  lines: {
    id: string;
    recipeId: string;
    units: number;
    netUnitPrice: number;
    variableCostSnapshot: number;
    contribution: number;
  }[];
};

export type CostVariance = {
  id: string;
  ingredientId: string;
  periodStart: string;
  periodEnd: string;
  theoreticalQty: number;
  actualQty: number;
  qtyDiff: number;
  pctDiff: number;
  valueDiff: number;
  rootCause?: string;
  correctiveAction?: string;
  ownerName?: string;
};

export type BusinessModel =
  | "casa"
  | "bodega"
  | "panaderia"
  | "pasteleria"
  | "hamburgueseria"
  | "pizzeria"
  | "restaurante"
  | "cocina_compartida"
  | "cocina_fantasma"
  | "otro";

export type CostingState = {
  orgName: string;
  controlCurrency: Currency;
  businessModel: BusinessModel;
  ingredients: Ingredient[];
  yields: YieldMeasurement[];
  recipes: RecipeFixed[];
  prices: PriceScenario[];
  purchases: Purchase[];
  movements: InventoryMovement[];
  laborRates: LaborRate[];
  sales: SaleRecord[];
  variances: CostVariance[];
  indirectExpenses: {
    id: string;
    label: string;
    amount: number;
    allocationBase: string;
    covers: string;
  }[];
};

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
  };
}

export function loadState(): CostingState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return { ...emptyState(), ...JSON.parse(raw) } as CostingState;
  } catch {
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
