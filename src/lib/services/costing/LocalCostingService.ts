import { BaseService } from "@/lib/services/base/BaseService";
import { productiveHourCost, roundMoney } from "@/lib/formulas";
import {
  buildPriceScenario,
  buildRecipe,
  createIngredient,
  createYield,
  effectiveIngredientCost,
  emptyState,
  normalizeState,
  recostRecipe as recostRecipeLine,
  repriceScenario as repriceScenarioFrom,
  seedPancakeExample,
} from "@/lib/local-costing";
import { variableUnitCostForSale } from "@/lib/sales";
import { changeOf, type MutationResult } from "@/lib/services/costing/mutation";
import type {
  BusinessModel,
  CostingState,
  Currency,
  Ingredient,
  InventoryMovement,
  RecipeFixed,
  SalesChannel,
  YieldStage,
} from "@/types";

/**
 * Domain orchestration for the local MVP costing loop.
 * Screen/Hook call this service; the Data layer (CostingProvider) only commits results.
 */
export class LocalCostingService extends BaseService {
  constructor() {
    super("LocalCostingService");
  }

  setOrg(
    s: CostingState,
    name: string,
    currency: Currency,
    model: BusinessModel,
  ): MutationResult {
    return {
      next: { ...s, orgName: name, controlCurrency: currency, businessModel: model },
      events: [
        {
          action: "org.updated",
          entity: "system",
          summary: `Negocio actualizado: ${name} (${currency})`,
          changes: [
            changeOf("nombre", s.orgName, name),
            changeOf("moneda", s.controlCurrency, currency),
            changeOf("modelo", s.businessModel, model),
          ],
        },
      ],
    };
  }

  upsertIngredient(
    s: CostingState,
    ing: Omit<Ingredient, "id" | "unitCost"> & { id?: string },
  ): MutationResult<Ingredient> {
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
      const previous = s.ingredients.find((i) => i.id === ing.id);
      const updated: Ingredient = {
        ...created,
        id: ing.id,
        usableUnitCost: ing.usableUnitCost ?? previous?.usableUnitCost,
        useYieldAdjustedCost: ing.useYieldAdjustedCost,
      };
      return {
        next: {
          ...s,
          ingredients: s.ingredients.map((i) => (i.id === ing.id ? updated : i)),
        },
        events: [
          {
            action: "ingredient.updated",
            entity: "ingredient",
            entityId: ing.id,
            summary: `Insumo editado: ${ing.name}`,
            changes: previous
              ? [
                  changeOf("costo unitario", previous.unitCost, created.unitCost),
                  changeOf("precio empaque", previous.packPrice, created.packPrice),
                  changeOf("cantidad empaque", previous.packQty, created.packQty),
                ].filter((c) => c.before !== c.after)
              : undefined,
          },
        ],
        result: updated,
      };
    }
    return {
      next: { ...s, ingredients: [...s.ingredients, created] },
      events: [
        {
          action: "ingredient.created",
          entity: "ingredient",
          entityId: created.id,
          summary: `Insumo creado: ${created.name}`,
          changes: [changeOf("costo unitario", null, created.unitCost)],
        },
      ],
      result: created,
    };
  }

  deleteIngredient(s: CostingState, id: string): MutationResult {
    const ingredient = s.ingredients.find((i) => i.id === id);
    if (!ingredient) throw new Error("El insumo ya no existe");
    const usedIn = s.recipes.filter((r) => r.lines.some((l) => l.ingredientId === id));
    if (usedIn.length > 0) {
      throw new Error(
        `No se puede eliminar: lo usan ${usedIn.map((r) => r.name).join(", ")}. Quítalo de esas recetas primero.`,
      );
    }
    return {
      next: { ...s, ingredients: s.ingredients.filter((i) => i.id !== id) },
      events: [
        {
          action: "ingredient.deleted",
          entity: "ingredient",
          entityId: id,
          summary: `Insumo eliminado: ${ingredient.name}`,
        },
      ],
    };
  }

  addYield(
    s: CostingState,
    input: {
      ingredientId: string;
      stage: YieldStage;
      grossQty: number;
      usableQty: number;
      purchaseCost: number;
      applyToIngredient: boolean;
      notes?: string;
    },
  ): MutationResult {
    const ingredient = s.ingredients.find((i) => i.id === input.ingredientId);
    if (!ingredient) throw new Error("Selecciona un insumo del catálogo");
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
            ? { ...i, useYieldAdjustedCost: true, usableUnitCost: y.usableUnitCost }
            : i,
        )
      : s.ingredients;
    return {
      next: { ...s, yields: [y, ...s.yields], ingredients },
      events: [
        {
          action: "yield.measured",
          entity: "yield",
          entityId: y.id,
          summary: `Merma medida en ${ingredient.name}: ${y.mermaPct}%`,
          changes: input.applyToIngredient
            ? [
                changeOf(
                  "costo efectivo",
                  ingredient.useYieldAdjustedCost && ingredient.usableUnitCost != null
                    ? ingredient.usableUnitCost
                    : ingredient.unitCost,
                  y.usableUnitCost,
                ),
              ]
            : undefined,
        },
      ],
    };
  }

  saveRecipe(
    s: CostingState,
    input: {
      id?: string;
      name: string;
      portions: number;
      lines: { ingredientId: string; qtyUsed: number }[];
      notes?: string;
      processSteps?: { title: string; detail: string }[];
    },
  ): MutationResult<RecipeFixed> {
    const built = buildRecipe(input.name, input.portions, input.lines, s.ingredients);
    const processSteps =
      input.processSteps && input.processSteps.length > 0
        ? input.processSteps.map((step) => ({
            id: crypto.randomUUID(),
            title: step.title,
            detail: step.detail,
          }))
        : undefined;
    const withProcess: RecipeFixed = {
      ...built,
      notes: input.notes,
      processSteps,
    };
    if (input.id) {
      const previous = s.recipes.find((r) => r.id === input.id);
      const saved = { ...withProcess, id: input.id, version: (previous?.version ?? 0) + 1 };
      return {
        next: { ...s, recipes: s.recipes.map((r) => (r.id === input.id ? saved : r)) },
        events: [
          {
            action: "recipe.updated",
            entity: "recipe",
            entityId: saved.id,
            summary: `Receta editada: ${saved.name} (v${saved.version})`,
            changes: previous
              ? [
                  changeOf("costo por porción", previous.portionCost, saved.portionCost),
                  changeOf("porciones", previous.portions, saved.portions),
                ].filter((c) => c.before !== c.after)
              : undefined,
          },
        ],
        result: saved,
      };
    }
    return {
      next: { ...s, recipes: [withProcess, ...s.recipes] },
      events: [
        {
          action: "recipe.created",
          entity: "recipe",
          entityId: withProcess.id,
          summary: `Receta creada: ${withProcess.name}`,
          changes: [changeOf("costo por porción", null, withProcess.portionCost)],
        },
      ],
      result: withProcess,
    };
  }

  deleteRecipe(s: CostingState, id: string): MutationResult {
    const recipe = s.recipes.find((r) => r.id === id);
    if (!recipe) throw new Error("La receta ya no existe");
    return {
      next: {
        ...s,
        recipes: s.recipes.filter((r) => r.id !== id),
        prices: s.prices.filter((p) => p.recipeId !== id),
      },
      events: [
        {
          action: "recipe.deleted",
          entity: "recipe",
          entityId: id,
          summary: `Receta eliminada: ${recipe.name}`,
        },
      ],
    };
  }

  recostRecipe(s: CostingState, id: string): MutationResult {
    const recipe = s.recipes.find((r) => r.id === id);
    if (!recipe) throw new Error("La receta ya no existe");
    const rebuilt = recostRecipeLine(recipe, s.ingredients);
    return {
      next: { ...s, recipes: s.recipes.map((r) => (r.id === id ? rebuilt : r)) },
      events: [
        {
          action: "recipe.recosted",
          entity: "recipe",
          entityId: id,
          summary: `Costos actualizados: ${recipe.name} (v${rebuilt.version})`,
          reason: "Un insumo cambió de costo",
          changes: [changeOf("costo por porción", recipe.portionCost, rebuilt.portionCost)],
        },
      ],
    };
  }

  savePrice(
    s: CostingState,
    input: {
      recipeId: string;
      packagingPerPortion: number;
      otherDirectPerPortion: number;
      laborPerPortion: number;
      targetMarginPct: number;
      channel: SalesChannel;
      channelFeePct: number;
    },
  ): MutationResult {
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
    const previous = s.prices.find(
      (p) => p.recipeId === input.recipeId && p.channel === input.channel,
    );
    const others = s.prices.filter(
      (p) => !(p.recipeId === input.recipeId && p.channel === input.channel),
    );
    return {
      next: { ...s, prices: [scenario, ...others] },
      events: [
        {
          action: previous ? "price.updated" : "price.created",
          entity: "price",
          entityId: scenario.id,
          summary: `Precio ${previous ? "actualizado" : "definido"}: ${recipe.name} (${input.channel})`,
          changes: [
            changeOf(
              "precio orientativo",
              previous?.indicativePrice ?? null,
              scenario.indicativePrice,
            ),
            changeOf("margen %", previous?.targetMarginPct ?? null, scenario.targetMarginPct),
          ],
        },
      ],
    };
  }

  repriceScenario(s: CostingState, scenarioId: string): MutationResult {
    const scenario = s.prices.find((p) => p.id === scenarioId);
    const recipe = scenario && s.recipes.find((r) => r.id === scenario.recipeId);
    if (!scenario || !recipe) throw new Error("Escenario o receta no encontrados");
    const rebuilt = repriceScenarioFrom(scenario, recipe);
    return {
      next: { ...s, prices: s.prices.map((p) => (p.id === scenarioId ? rebuilt : p)) },
      events: [
        {
          action: "price.recalculated",
          entity: "price",
          entityId: scenarioId,
          summary: `Precio recalculado: ${recipe.name} (${scenario.channel})`,
          reason: "La receta cambió de costo",
          changes: [
            changeOf("precio orientativo", scenario.indicativePrice, rebuilt.indicativePrice),
          ],
        },
      ],
    };
  }

  addPurchase(
    s: CostingState,
    input: {
      supplier?: string;
      invoiceCurrency: Currency;
      exchangeRate: number;
      rateSource?: string;
      lines: { ingredientId: string; qty: number; unitPriceOriginal: number }[];
    },
  ): MutationResult {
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
    const changes: ReturnType<typeof changeOf>[] = [];
    const ingredients = s.ingredients.map((ing) => {
      const line = lines.find((l) => l.ingredientId === ing.id);
      if (!line) return ing;
      const updated = createIngredient({
        name: ing.name,
        baseUnit: ing.baseUnit,
        packQty: line.qty,
        packPrice: roundMoney(line.lineTotalControl),
        currency: s.controlCurrency,
        notes: ing.notes,
        useYieldAdjustedCost: ing.useYieldAdjustedCost,
        usableUnitCost: ing.usableUnitCost,
      });
      changes.push(changeOf(`${ing.name}: costo unitario`, ing.unitCost, updated.unitCost));
      return { ...updated, id: ing.id };
    });
    const occurredAt = new Date().toISOString();
    const movements = lines.map((l) => ({
      id: crypto.randomUUID(),
      ingredientId: l.ingredientId,
      type: "purchase" as const,
      qty: l.qty,
      unitCostSnapshot: roundMoney(l.lineTotalControl / l.qty),
      occurredAt,
      notes: `Compra ${purchaseId.slice(0, 8)}`,
    }));
    return {
      next: {
        ...s,
        ingredients,
        purchases: [
          {
            id: purchaseId,
            purchasedAt: occurredAt,
            supplier: input.supplier,
            invoiceCurrency: input.invoiceCurrency,
            exchangeRate: input.exchangeRate,
            rateSource: input.rateSource,
            lines,
          },
          ...s.purchases,
        ],
        movements: [...movements, ...s.movements],
      },
      events: [
        {
          action: "purchase.recorded",
          entity: "purchase",
          entityId: purchaseId,
          summary: `Compra registrada${input.supplier ? ` a ${input.supplier}` : ""}: ${lines.length} línea(s)`,
          reason: input.rateSource,
          changes,
        },
      ],
    };
  }

  addLaborRate(
    s: CostingState,
    input: { label: string; periodCompensation: number; productiveHours: number },
  ): MutationResult {
    const hourCost = roundMoney(
      productiveHourCost(input.periodCompensation, input.productiveHours),
    );
    const id = crypto.randomUUID();
    return {
      next: {
        ...s,
        laborRates: [
          {
            id,
            label: input.label,
            periodCompensation: input.periodCompensation,
            productiveHours: input.productiveHours,
            hourCost,
          },
          ...s.laborRates,
        ],
      },
      events: [
        {
          action: "labor.added",
          entity: "labor",
          entityId: id,
          summary: `Costo de mano de obra: ${input.label}`,
          changes: [changeOf("costo por hora", null, hourCost)],
        },
      ],
    };
  }

  deleteLaborRate(s: CostingState, id: string): MutationResult {
    const rate = s.laborRates.find((r) => r.id === id);
    if (!rate) throw new Error("La tarifa ya no existe");
    return {
      next: { ...s, laborRates: s.laborRates.filter((r) => r.id !== id) },
      events: [
        {
          action: "labor.deleted",
          entity: "labor",
          entityId: id,
          summary: `Tarifa de mano de obra eliminada: ${rate.label}`,
          changes: [changeOf("costo por hora", rate.hourCost, null)],
        },
      ],
    };
  }

  addSale(
    s: CostingState,
    input: {
      channel: SalesChannel;
      lines: { recipeId: string; units: number; netUnitPrice: number }[];
    },
  ): MutationResult {
    const id = crypto.randomUUID();
    const occurredAt = new Date().toISOString();
    const consumeMoves: InventoryMovement[] = [];
    const lines = input.lines.map((l) => {
      const recipe = s.recipes.find((r) => r.id === l.recipeId);
      if (!recipe) throw new Error("Receta no encontrada");
      const variable = variableUnitCostForSale(
        s.prices,
        l.recipeId,
        input.channel,
        recipe.portionCost,
      );
      for (const rl of recipe.lines) {
        const ing = s.ingredients.find((i) => i.id === rl.ingredientId);
        const qty = roundMoney(rl.qtyUsed * l.units, 6);
        if (qty <= 0) continue;
        consumeMoves.push({
          id: crypto.randomUUID(),
          ingredientId: rl.ingredientId,
          type: "sale_consume",
          qty,
          unitCostSnapshot: ing ? effectiveIngredientCost(ing) : rl.unitCostSnapshot,
          occurredAt,
          notes: `Venta ${id.slice(0, 8)} · ${recipe.name}`,
          referenceId: id,
        });
      }
      return {
        id: crypto.randomUUID(),
        recipeId: l.recipeId,
        recipeVersion: recipe.version,
        units: l.units,
        netUnitPrice: l.netUnitPrice,
        variableCostSnapshot: variable,
        contribution: roundMoney((l.netUnitPrice - variable) * l.units),
      };
    });
    const total = roundMoney(lines.reduce((sum, l) => sum + l.contribution, 0));
    return {
      next: {
        ...s,
        sales: [{ id, soldAt: occurredAt, channel: input.channel, lines }, ...s.sales],
        movements: [...consumeMoves, ...s.movements],
      },
      events: [
        {
          action: "sale.recorded",
          entity: "sale",
          entityId: id,
          summary: `Venta registrada (${input.channel}): contribución ${total}`,
        },
      ],
    };
  }

  deleteSale(s: CostingState, id: string): MutationResult {
    const sale = s.sales.find((x) => x.id === id);
    if (!sale) throw new Error("La venta ya no existe");
    return {
      next: {
        ...s,
        sales: s.sales.filter((x) => x.id !== id),
        movements: s.movements.filter((m) => m.referenceId !== id),
      },
      events: [
        {
          action: "sale.deleted",
          entity: "sale",
          entityId: id,
          summary: `Venta eliminada (${sale.channel})`,
        },
      ],
    };
  }

  addVariance(
    s: CostingState,
    input: {
      ingredientId: string;
      theoreticalQty: number;
      actualQty: number;
      unitCost: number;
      rootCause?: string;
      correctiveAction?: string;
      ownerName?: string;
    },
  ): MutationResult {
    const qtyDiff = input.actualQty - input.theoreticalQty;
    const pctDiff =
      input.theoreticalQty === 0 ? 0 : roundMoney((qtyDiff / input.theoreticalQty) * 100, 2);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const ingredient = s.ingredients.find((i) => i.id === input.ingredientId);
    return {
      next: {
        ...s,
        variances: [
          {
            id,
            ingredientId: input.ingredientId,
            periodStart: now,
            periodEnd: now,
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
      },
      events: [
        {
          action: "variance.recorded",
          entity: "variance",
          entityId: id,
          summary: `Varianza en ${ingredient?.name ?? "insumo"}: ${pctDiff}%`,
          reason: input.rootCause,
        },
      ],
    };
  }

  addIndirect(
    s: CostingState,
    input: { label: string; amount: number; allocationBase: string; covers: string },
  ): MutationResult {
    const id = crypto.randomUUID();
    return {
      next: { ...s, indirectExpenses: [{ id, ...input }, ...s.indirectExpenses] },
      events: [
        {
          action: "indirect.added",
          entity: "indirect",
          entityId: id,
          summary: `Gasto indirecto: ${input.label}`,
        },
      ],
    };
  }

  deleteIndirect(s: CostingState, id: string): MutationResult {
    const row = s.indirectExpenses.find((x) => x.id === id);
    if (!row) throw new Error("El gasto ya no existe");
    return {
      next: { ...s, indirectExpenses: s.indirectExpenses.filter((x) => x.id !== id) },
      events: [
        {
          action: "indirect.deleted",
          entity: "indirect",
          entityId: id,
          summary: `Gasto indirecto eliminado: ${row.label}`,
          changes: [changeOf("monto", row.amount, null)],
        },
      ],
    };
  }

  loadExample(s: CostingState): MutationResult {
    return {
      next: { ...seedPancakeExample(), events: s.events },
      events: [
        {
          action: "system.example-loaded",
          entity: "system",
          summary: "Ejemplo de panquecas cargado (reemplazó los datos)",
        },
      ],
    };
  }

  resetAll(): MutationResult {
    return {
      next: emptyState(),
      events: [
        {
          action: "system.reset",
          entity: "system",
          summary: "Todos los datos fueron borrados",
        },
      ],
    };
  }

  importJson(json: string): MutationResult {
    const parsed: unknown = JSON.parse(json);
    const next = normalizeState(parsed);
    return {
      next,
      events: [
        {
          action: "system.imported",
          entity: "system",
          summary: `Datos importados: ${next.ingredients.length} insumos, ${next.recipes.length} recetas`,
        },
      ],
    };
  }
}

export const localCostingService = new LocalCostingService();
