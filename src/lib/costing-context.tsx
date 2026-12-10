"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  buildPriceScenario,
  buildRecipe,
  createIngredient,
  createYield,
  emptyState,
  loadState,
  saveState,
  seedPancakeExample,
  type CostingState,
  type Ingredient,
  type RecipeFixed,
  type SalesChannel,
  type YieldStage,
} from "./local-costing";
import { productiveHourCost, roundMoney } from "./formulas";

type CostingContextValue = {
  state: CostingState;
  hydrated: boolean;
  setOrg: (name: string, currency: CostingState["controlCurrency"], model: CostingState["businessModel"]) => void;
  upsertIngredient: (ing: Omit<Ingredient, "id" | "unitCost"> & { id?: string }) => void;
  deleteIngredient: (id: string) => void;
  addYield: (input: {
    ingredientId: string;
    stage: YieldStage;
    grossQty: number;
    usableQty: number;
    purchaseCost: number;
    applyToIngredient: boolean;
    notes?: string;
  }) => void;
  saveRecipe: (input: {
    id?: string;
    name: string;
    portions: number;
    lines: { ingredientId: string; qtyUsed: number }[];
  }) => RecipeFixed;
  deleteRecipe: (id: string) => void;
  savePrice: (input: {
    recipeId: string;
    packagingPerPortion: number;
    otherDirectPerPortion: number;
    laborPerPortion: number;
    targetMarginPct: number;
    channel: SalesChannel;
    channelFeePct: number;
  }) => void;
  addPurchase: (input: {
    supplier?: string;
    invoiceCurrency: CostingState["controlCurrency"];
    exchangeRate: number;
    rateSource?: string;
    lines: { ingredientId: string; qty: number; unitPriceOriginal: number }[];
  }) => void;
  addLaborRate: (input: {
    label: string;
    periodCompensation: number;
    productiveHours: number;
  }) => void;
  addSale: (input: {
    channel: SalesChannel;
    lines: { recipeId: string; units: number; netUnitPrice: number }[];
  }) => void;
  addVariance: (input: {
    ingredientId: string;
    theoreticalQty: number;
    actualQty: number;
    unitCost: number;
    rootCause?: string;
    correctiveAction?: string;
    ownerName?: string;
  }) => void;
  addIndirect: (input: {
    label: string;
    amount: number;
    allocationBase: string;
    covers: string;
  }) => void;
  loadExample: () => void;
  resetAll: () => void;
};

const CostingContext = createContext<CostingContextValue | null>(null);

function subscribe() {
  return () => {};
}

export function CostingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CostingState>(emptyState);
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    setState(loadState());
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  const update = useCallback((fn: (prev: CostingState) => CostingState) => {
    setState((prev) => fn(prev));
  }, []);

  const value = useMemo<CostingContextValue>(
    () => ({
      state,
      hydrated,
      setOrg: (name, currency, model) =>
        update((s) => ({ ...s, orgName: name, controlCurrency: currency, businessModel: model })),
      upsertIngredient: (ing) =>
        update((s) => {
          const created = createIngredient({
            name: ing.name,
            baseUnit: ing.baseUnit,
            packQty: ing.packQty,
            packPrice: ing.packPrice,
            currency: ing.currency,
            notes: ing.notes,
            useYieldAdjustedCost: ing.useYieldAdjustedCost,
            usableUnitCost: ing.usableUnitCost,
          });
          if (ing.id) {
            return {
              ...s,
              ingredients: s.ingredients.map((i) =>
                i.id === ing.id
                  ? {
                      ...created,
                      id: ing.id,
                      usableUnitCost: ing.usableUnitCost ?? i.usableUnitCost,
                      useYieldAdjustedCost: ing.useYieldAdjustedCost,
                    }
                  : i,
              ),
            };
          }
          return { ...s, ingredients: [...s.ingredients, created] };
        }),
      deleteIngredient: (id) =>
        update((s) => ({ ...s, ingredients: s.ingredients.filter((i) => i.id !== id) })),
      addYield: (input) =>
        update((s) => {
          const y = createYield({
            ingredientId: input.ingredientId,
            stage: input.stage,
            grossQty: input.grossQty,
            usableQty: input.usableQty,
            purchaseCost: input.purchaseCost,
            notes: input.notes,
          });
          const ingredients = input.applyToIngredient
            ? s.ingredients.map((i) =>
                i.id === input.ingredientId
                  ? {
                      ...i,
                      useYieldAdjustedCost: true,
                      usableUnitCost: y.usableUnitCost,
                    }
                  : i,
              )
            : s.ingredients;
          return { ...s, yields: [y, ...s.yields], ingredients };
        }),
      saveRecipe: (input) => {
        let saved!: RecipeFixed;
        update((s) => {
          saved = buildRecipe(input.name, input.portions, input.lines, s.ingredients);
          if (input.id) {
            saved = { ...saved, id: input.id, version: (s.recipes.find((r) => r.id === input.id)?.version ?? 0) + 1 };
            return {
              ...s,
              recipes: s.recipes.map((r) => (r.id === input.id ? saved : r)),
            };
          }
          return { ...s, recipes: [saved, ...s.recipes] };
        });
        return saved;
      },
      deleteRecipe: (id) =>
        update((s) => ({
          ...s,
          recipes: s.recipes.filter((r) => r.id !== id),
          prices: s.prices.filter((p) => p.recipeId !== id),
        })),
      savePrice: (input) =>
        update((s) => {
          const recipe = s.recipes.find((r) => r.id === input.recipeId);
          if (!recipe) throw new Error("Receta no encontrada");
          const scenario = buildPriceScenario({
            recipeId: input.recipeId,
            portionIngredientCost: recipe.portionCost,
            packagingPerPortion: input.packagingPerPortion,
            otherDirectPerPortion: input.otherDirectPerPortion,
            laborPerPortion: input.laborPerPortion,
            targetMarginPct: input.targetMarginPct,
            channel: input.channel,
            channelFeePct: input.channelFeePct,
          });
          const others = s.prices.filter(
            (p) => !(p.recipeId === input.recipeId && p.channel === input.channel),
          );
          return { ...s, prices: [scenario, ...others] };
        }),
      addPurchase: (input) =>
        update((s) => {
          const purchaseId = crypto.randomUUID();
          const lines = input.lines.map((l) => {
            const original = roundMoney(l.qty * l.unitPriceOriginal);
            const control = roundMoney(original * input.exchangeRate);
            return {
              id: crypto.randomUUID(),
              ingredientId: l.ingredientId,
              qty: l.qty,
              unitPriceOriginal: l.unitPriceOriginal,
              lineTotalOriginal: original,
              lineTotalControl: control,
            };
          });
          const ingredients = s.ingredients.map((ing) => {
            const line = lines.find((l) => l.ingredientId === ing.id);
            if (!line) return ing;
            const newPackPrice = roundMoney(line.lineTotalControl);
            const newPackQty = line.qty;
            const updated = createIngredient({
              name: ing.name,
              baseUnit: ing.baseUnit,
              packQty: newPackQty,
              packPrice: newPackPrice,
              currency: s.controlCurrency,
              notes: ing.notes,
              useYieldAdjustedCost: ing.useYieldAdjustedCost,
              usableUnitCost: ing.usableUnitCost,
            });
            return { ...updated, id: ing.id };
          });
          const movements = lines.map((l) => ({
            id: crypto.randomUUID(),
            ingredientId: l.ingredientId,
            type: "purchase" as const,
            qty: l.qty,
            unitCostSnapshot: roundMoney(l.lineTotalControl / l.qty),
            occurredAt: new Date().toISOString(),
            notes: `Compra ${purchaseId.slice(0, 8)}`,
          }));
          return {
            ...s,
            ingredients,
            purchases: [
              {
                id: purchaseId,
                purchasedAt: new Date().toISOString(),
                supplier: input.supplier,
                invoiceCurrency: input.invoiceCurrency,
                exchangeRate: input.exchangeRate,
                rateSource: input.rateSource,
                lines,
              },
              ...s.purchases,
            ],
            movements: [...movements, ...s.movements],
          };
        }),
      addLaborRate: (input) =>
        update((s) => ({
          ...s,
          laborRates: [
            {
              id: crypto.randomUUID(),
              label: input.label,
              periodCompensation: input.periodCompensation,
              productiveHours: input.productiveHours,
              hourCost: roundMoney(
                productiveHourCost(input.periodCompensation, input.productiveHours),
              ),
            },
            ...s.laborRates,
          ],
        })),
      addSale: (input) =>
        update((s) => {
          const lines = input.lines.map((l) => {
            const recipe = s.recipes.find((r) => r.id === l.recipeId);
            if (!recipe) throw new Error("Receta no encontrada");
            const variable = recipe.portionCost;
            return {
              id: crypto.randomUUID(),
              recipeId: l.recipeId,
              units: l.units,
              netUnitPrice: l.netUnitPrice,
              variableCostSnapshot: variable,
              contribution: roundMoney((l.netUnitPrice - variable) * l.units),
            };
          });
          return {
            ...s,
            sales: [
              {
                id: crypto.randomUUID(),
                soldAt: new Date().toISOString(),
                channel: input.channel,
                lines,
              },
              ...s.sales,
            ],
          };
        }),
      addVariance: (input) =>
        update((s) => {
          const qtyDiff = input.actualQty - input.theoreticalQty;
          const pctDiff =
            input.theoreticalQty === 0
              ? 0
              : roundMoney((qtyDiff / input.theoreticalQty) * 100, 2);
          return {
            ...s,
            variances: [
              {
                id: crypto.randomUUID(),
                ingredientId: input.ingredientId,
                periodStart: new Date().toISOString(),
                periodEnd: new Date().toISOString(),
                theoreticalQty: input.theoreticalQty,
                actualQty: input.actualQty,
                qtyDiff: roundMoney(qtyDiff),
                pctDiff,
                valueDiff: roundMoney(qtyDiff * input.unitCost),
                rootCause: input.rootCause,
                correctiveAction: input.correctiveAction,
                ownerName: input.ownerName,
              },
              ...s.variances,
            ],
          };
        }),
      addIndirect: (input) =>
        update((s) => ({
          ...s,
          indirectExpenses: [
            { id: crypto.randomUUID(), ...input },
            ...s.indirectExpenses,
          ],
        })),
      loadExample: () => setState(seedPancakeExample()),
      resetAll: () => setState(emptyState()),
    }),
    [state, hydrated, update],
  );

  return <CostingContext.Provider value={value}>{children}</CostingContext.Provider>;
}

export function useCosting() {
  const ctx = useContext(CostingContext);
  if (!ctx) throw new Error("useCosting debe usarse dentro de CostingProvider");
  return ctx;
}
