import { roundMoney } from "./formulas";
import type { CostingState, Currency, Ingredient, Purchase } from "@/types";

/**
 * The stored `exchangeRate` multiplies an invoice amount into the control currency.
 * People think of the rate as "Bs. per 1 USD", so the form speaks that language and
 * these helpers translate in both directions.
 */
export function toStoredRate(invoice: Currency, control: Currency, bsPerUsd: number): number {
  if (invoice === control) return 1;
  return invoice === "VES" ? 1 / bsPerUsd : bsPerUsd;
}

export function toBsPerUsd(invoice: Currency, control: Currency, storedRate: number): number | null {
  if (invoice === control || !(storedRate > 0)) return null;
  return invoice === "VES" ? 1 / storedRate : storedRate;
}

export type DraftLine = { key: string; ingredientId: string; qty: string; total: string };

export type LineIssues = Partial<Record<"ingredientId" | "qty" | "total", string>>;

export type DraftIssues = {
  rate?: string;
  lines: Record<string, LineIssues>;
  general?: string;
};

export function validateDraft(input: {
  invoice: Currency;
  control: Currency;
  rate: string;
  lines: DraftLine[];
}): DraftIssues {
  const issues: DraftIssues = { lines: {} };
  if (input.invoice !== input.control && !(Number(input.rate) > 0)) {
    issues.rate = "Escribe una tasa mayor que 0.";
  }
  const seen = new Set<string>();
  for (const line of input.lines) {
    const found: LineIssues = {};
    if (!line.ingredientId) found.ingredientId = "Elige un insumo.";
    else if (seen.has(line.ingredientId)) found.ingredientId = "Ya está en esta factura. Suma las cantidades en una sola línea.";
    else seen.add(line.ingredientId);
    if (!(Number(line.qty) > 0)) found.qty = "Mayor que 0.";
    if (!(Number(line.total) > 0)) found.total = "Escribe lo que pagaste.";
    if (Object.keys(found).length > 0) issues.lines[line.key] = found;
  }
  if (input.lines.length === 0) issues.general = "Agrega al menos una línea.";
  return issues;
}

export function hasIssues(issues: DraftIssues): boolean {
  return Boolean(issues.rate || issues.general || Object.keys(issues.lines).length > 0);
}

export type LineImpact = {
  ingredient: Ingredient;
  controlTotal: number;
  newUnitCost: number;
  previousUnitCost: number;
  /** Percentage change versus the current catalog cost; null when there is no previous cost. */
  deltaPct: number | null;
  recipesAffected: number;
  usesYieldCost: boolean;
};

/** Mirrors what `addPurchase` will write to the catalog, so the preview matches the result. */
export function lineImpact(
  state: CostingState,
  line: DraftLine,
  storedRate: number,
): LineImpact | null {
  const ingredient = state.ingredients.find((i) => i.id === line.ingredientId);
  const qty = Number(line.qty);
  const total = Number(line.total);
  if (!ingredient || !(qty > 0) || !(total > 0) || !(storedRate > 0)) return null;
  const controlTotal = roundMoney(roundMoney(total) * storedRate);
  const newUnitCost = controlTotal / qty;
  const previousUnitCost = ingredient.unitCost;
  return {
    ingredient,
    controlTotal,
    newUnitCost,
    previousUnitCost,
    deltaPct: previousUnitCost > 0 ? ((newUnitCost - previousUnitCost) / previousUnitCost) * 100 : null,
    recipesAffected: state.recipes.filter((r) => r.lines.some((l) => l.ingredientId === ingredient.id)).length,
    usesYieldCost: ingredient.useYieldAdjustedCost,
  };
}

export function purchaseTotalControl(p: Purchase): number {
  return roundMoney(p.lines.reduce((sum, l) => sum + l.lineTotalControl, 0));
}

export type RateSuggestion = { bsPerUsd: number; source?: string; at: string };

/** Distinct recent cross-currency rates, newest first, so repeated entry is one click. */
export function recentRates(purchases: Purchase[], control: Currency, limit = 3): RateSuggestion[] {
  const out: RateSuggestion[] = [];
  const seen = new Set<string>();
  for (const p of purchases) {
    const bs = toBsPerUsd(p.invoiceCurrency, control, p.exchangeRate);
    if (bs == null) continue;
    const rounded = Math.round(bs * 10_000) / 10_000;
    const key = `${rounded}|${p.rateSource ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ bsPerUsd: rounded, source: p.rateSource, at: p.purchasedAt });
    if (out.length >= limit) break;
  }
  return out;
}
