export type BaseUnit = "g" | "ml" | "unit";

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

export type MovementType =
  | "purchase"
  | "sale_consume"
  | "courtesy"
  | "waste"
  | "transfer_in"
  | "transfer_out"
  | "adjustment"
  | "internal_use";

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

/** Numbered elaboration step (ficha técnica / protocolo de producción). */
export type RecipeProcessStep = {
  id: string;
  title: string;
  detail: string;
};

export type RecipeFixed = {
  id: string;
  name: string;
  portions: number;
  lines: RecipeLine[];
  totalCost: number;
  portionCost: number;
  /** Ajustes técnicos o nota de proceso (contexto general). */
  notes?: string;
  /** Protocolo numerado: amasado, maduración, horneado, etc. */
  processSteps?: RecipeProcessStep[];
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
  type: MovementType;
  qty: number;
  unitCostSnapshot: number;
  occurredAt: string;
  notes?: string;
  /** Links a movement to a sale/purchase/etc. for reversal on delete. */
  referenceId?: string;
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
    /** Recipe version at sale time so historical COGS keeps the ficha used. */
    recipeVersion: number;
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

export type IndirectExpense = {
  id: string;
  label: string;
  amount: number;
  allocationBase: string;
  covers: string;
};

export type ActivityEntity =
  | "ingredient"
  | "recipe"
  | "price"
  | "purchase"
  | "yield"
  | "labor"
  | "sale"
  | "variance"
  | "indirect"
  | "system";

export type ActivityChange = {
  field: string;
  before: string | number | null;
  after: string | number | null;
};

/** Append-only record of who/when/where/what/why for every mutation. */
export type ActivityEvent = {
  id: string;
  at: string;
  /** Who performed the mutation (`local-user` until cloud auth cutover). */
  actor: string;
  action: string;
  entity: ActivityEntity;
  entityId?: string;
  summary: string;
  route: string;
  /** Why — required for destructive / recost / variance / import / reset. */
  reason?: string;
  changes?: ActivityChange[];
};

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
  indirectExpenses: IndirectExpense[];
  events: ActivityEvent[];
};
