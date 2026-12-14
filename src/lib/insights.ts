import { replacementCostAlerts } from "./analytics";
import { roundMoney } from "./formulas";
import { effectiveIngredientCost } from "./local-costing";
import type { CostingState, Ingredient, PriceScenario, RecipeFixed } from "@/types";

export type InsightSeverity = "critical" | "warning" | "info";

export type InsightAction =
  | { kind: "recost-recipe"; recipeId: string }
  | { kind: "reprice"; recipeId: string; scenarioId: string };

export type Insight = {
  id: string;
  severity: InsightSeverity;
  title: string;
  detail: string;
  href: string;
  action?: InsightAction;
};

const EPSILON = 1e-6;

export type RecipeDrift = {
  /** Lines whose ingredient no longer exists in the catalog. */
  orphanLines: number;
  /** Lines whose snapshot cost differs from the ingredient's current effective cost. */
  staleLines: number;
  currentPortionCost: number;
  storedPortionCost: number;
};

export function recipeDrift(recipe: RecipeFixed, ingredients: Ingredient[]): RecipeDrift {
  let orphanLines = 0;
  let staleLines = 0;
  let currentTotal = 0;
  for (const line of recipe.lines) {
    const ing = ingredients.find((i) => i.id === line.ingredientId);
    if (!ing) {
      orphanLines += 1;
      currentTotal += line.lineCost;
      continue;
    }
    const current = effectiveIngredientCost(ing);
    if (Math.abs(current - line.unitCostSnapshot) > EPSILON) staleLines += 1;
    currentTotal += current * line.qtyUsed;
  }
  return {
    orphanLines,
    staleLines,
    currentPortionCost: roundMoney(currentTotal / recipe.portions),
    storedPortionCost: recipe.portionCost,
  };
}

export function scenarioIsStale(scenario: PriceScenario, recipe: RecipeFixed): boolean {
  const expected =
    recipe.portionCost +
    scenario.packagingPerPortion +
    scenario.otherDirectPerPortion +
    scenario.laborPerPortion;
  return Math.abs(expected - scenario.directCost) > EPSILON;
}

export function computeInsights(state: CostingState): Insight[] {
  const insights: Insight[] = [];

  for (const recipe of state.recipes) {
    const drift = recipeDrift(recipe, state.ingredients);
    if (drift.orphanLines > 0) {
      insights.push({
        id: `orphan:${recipe.id}`,
        severity: "critical",
        title: `${recipe.name}: usa insumos eliminados`,
        detail: `${drift.orphanLines} línea(s) apuntan a un insumo que ya no existe. Edita la receta y reemplázalos.`,
        href: "/recetas",
      });
    } else if (drift.staleLines > 0) {
      insights.push({
        id: `stale-recipe:${recipe.id}`,
        severity: "warning",
        title: `${recipe.name}: costo desactualizado`,
        detail: `Un insumo cambió de costo. Porción guardada ${drift.storedPortionCost}, con costos actuales ${drift.currentPortionCost}.`,
        href: "/recetas",
        action: { kind: "recost-recipe", recipeId: recipe.id },
      });
    }

    const scenarios = state.prices.filter((p) => p.recipeId === recipe.id);
    if (scenarios.length === 0) {
      insights.push({
        id: `unpriced:${recipe.id}`,
        severity: "info",
        title: `${recipe.name}: sin precio`,
        detail: "Define margen y canal para obtener un precio orientativo.",
        href: `/precio?receta=${recipe.id}`,
      });
    }
    if (drift.staleLines === 0 && drift.orphanLines === 0) {
      for (const scenario of scenarios) {
        if (scenarioIsStale(scenario, recipe)) {
          insights.push({
            id: `stale-price:${scenario.id}`,
            severity: "warning",
            title: `${recipe.name}: precio desactualizado (${scenario.channel})`,
            detail: "La receta cambió después de calcular este precio.",
            href: `/precio?receta=${recipe.id}`,
            action: { kind: "reprice", recipeId: recipe.id, scenarioId: scenario.id },
          });
        }
      }
    }
  }

  if (state.recipes.length > 0) {
    const used = new Set(state.recipes.flatMap((r) => r.lines.map((l) => l.ingredientId)));
    const unused = state.ingredients.filter((i) => !used.has(i.id));
    if (unused.length > 0) {
      insights.push({
        id: "unused-ingredients",
        severity: "info",
        title: `${unused.length} insumo(s) sin usar en recetas`,
        detail: unused
          .slice(0, 4)
          .map((i) => i.name)
          .join(", "),
        href: "/insumos",
      });
    }
  }

  for (const alert of replacementCostAlerts(state).slice(0, 5)) {
    insights.push({
      id: `replacement:${alert.ingredientId}`,
      severity: "warning",
      title: `${alert.name}: costo de reposición`,
      detail: `La última compra se movió ${alert.changePct}% respecto al catálogo. Actualiza el empaque o usa costo de reposición.`,
      href: "/compras",
    });
  }

  if (state.laborRates.length === 0 && state.prices.length > 0) {
    insights.push({
      id: "owner-labor-missing",
      severity: "warning",
      title: "Sin mano de obra valorada",
      detail: "El badge de rentable no aplica si el dueño trabaja gratis. Define al menos una tarifa.",
      href: "/mano-obra",
    });
  }

  const rank: Record<InsightSeverity, number> = { critical: 0, warning: 1, info: 2 };
  return insights.sort((a, b) => rank[a.severity] - rank[b.severity]);
}

export type JourneyStep = {
  key: string;
  label: string;
  description: string;
  href: string;
  done: boolean;
  optional?: boolean;
};

export function computeJourney(state: CostingState): JourneyStep[] {
  return [
    {
      key: "insumos",
      label: "Registra tus insumos",
      description: "Precio y contenido del empaque",
      href: "/insumos",
      done: state.ingredients.length > 0,
    },
    {
      key: "rendimiento",
      label: "Mide la merma",
      description: "Solo para insumos que no se usan completos",
      href: "/rendimiento",
      done: state.yields.length > 0,
      optional: true,
    },
    {
      key: "recetas",
      label: "Arma una receta",
      description: "Costo total y por porción",
      href: "/recetas",
      done: state.recipes.length > 0,
    },
    {
      key: "precio",
      label: "Define el precio",
      description: "Margen, canal y empaque",
      href: "/precio",
      done: state.prices.length > 0,
    },
  ];
}

export function nextJourneyStep(steps: JourneyStep[]): JourneyStep | undefined {
  return steps.find((s) => !s.done && !s.optional);
}
