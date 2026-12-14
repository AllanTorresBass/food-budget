import { roundMoney } from "@/lib/formulas";
import type { PriceScenario, SaleRecord, SalesChannel } from "@/types";

export const CHANNEL_LABELS: Record<SalesChannel, string> = {
  mostrador: "Mostrador",
  plataforma: "Plataforma",
  delivery_propio: "Delivery propio",
  retiro: "Retiro",
  evento: "Evento",
  otro: "Otro",
};

export const CHANNEL_ORDER: SalesChannel[] = [
  "mostrador",
  "plataforma",
  "delivery_propio",
  "retiro",
  "evento",
  "otro",
];

export function channelLabel(channel: SalesChannel): string {
  return CHANNEL_LABELS[channel] ?? channel;
}

export function saleRevenue(sale: SaleRecord): number {
  return sale.lines.reduce((s, l) => s + l.units * l.netUnitPrice, 0);
}

export function saleContribution(sale: SaleRecord): number {
  return sale.lines.reduce((s, l) => s + l.contribution, 0);
}

export function saleUnits(sale: SaleRecord): number {
  return sale.lines.reduce((s, l) => s + l.units, 0);
}

/** Contribution as a share of net sales. Null when there is no revenue to divide by. */
export function contributionMarginPct(revenue: number, contribution: number): number | null {
  return revenue > 0 ? (contribution / revenue) * 100 : null;
}

export type SalesTotals = {
  count: number;
  units: number;
  revenue: number;
  contribution: number;
  marginPct: number | null;
};

export function summarizeSales(sales: SaleRecord[]): SalesTotals {
  const revenue = sales.reduce((s, x) => s + saleRevenue(x), 0);
  const contribution = sales.reduce((s, x) => s + saleContribution(x), 0);
  return {
    count: sales.length,
    units: sales.reduce((s, x) => s + saleUnits(x), 0),
    revenue,
    contribution,
    marginPct: contributionMarginPct(revenue, contribution),
  };
}

export type ProductSummary = {
  recipeId: string;
  units: number;
  revenue: number;
  contribution: number;
  marginPct: number | null;
};

export function summarizeByProduct(sales: SaleRecord[]): ProductSummary[] {
  const map = new Map<string, Omit<ProductSummary, "marginPct">>();
  for (const sale of sales) {
    for (const l of sale.lines) {
      const cur = map.get(l.recipeId) ?? { recipeId: l.recipeId, units: 0, revenue: 0, contribution: 0 };
      cur.units += l.units;
      cur.revenue += l.units * l.netUnitPrice;
      cur.contribution += l.contribution;
      map.set(l.recipeId, cur);
    }
  }
  return [...map.values()]
    .map((p) => ({ ...p, marginPct: contributionMarginPct(p.revenue, p.contribution) }))
    .sort((a, b) => b.contribution - a.contribution);
}

export type ChannelSummary = { channel: SalesChannel; revenue: number; contribution: number };

export function summarizeByChannel(sales: SaleRecord[]): ChannelSummary[] {
  const map = new Map<SalesChannel, ChannelSummary>();
  for (const sale of sales) {
    const cur = map.get(sale.channel) ?? { channel: sale.channel, revenue: 0, contribution: 0 };
    cur.revenue += saleRevenue(sale);
    cur.contribution += saleContribution(sale);
    map.set(sale.channel, cur);
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

/** Price from the saved pricing scenario, preferring the same channel. Scenarios are newest first. */
export function suggestedPrice(
  scenarios: PriceScenario[],
  recipeId: string,
  channel: SalesChannel,
): number | undefined {
  const forRecipe = scenarios.filter((p) => p.recipeId === recipeId);
  const match = forRecipe.find((p) => p.channel === channel) ?? forRecipe[0];
  return match && match.indicativePrice > 0 ? match.indicativePrice : undefined;
}

/**
 * Variable unit cost for contribution: prefer the price scenario's direct cost
 * (ingredients + packaging + other + labor) for the sale channel.
 */
export function variableUnitCostForSale(
  scenarios: PriceScenario[],
  recipeId: string,
  channel: SalesChannel,
  fallbackPortionCost: number,
): number {
  const forRecipe = scenarios.filter((p) => p.recipeId === recipeId);
  const match = forRecipe.find((p) => p.channel === channel) ?? forRecipe[0];
  if (match && Number.isFinite(match.directCost) && match.directCost >= 0) {
    return match.directCost;
  }
  return fallbackPortionCost;
}

export type SaleDraftLine = { key: string; recipeId: string; units: string; price: string };

export type LinePreview = {
  revenue: number;
  variableCost: number;
  contribution: number;
  unitContribution: number;
  marginPct: number | null;
};

export function previewLine(units: number, price: number, variableUnitCost: number): LinePreview | null {
  if (!Number.isFinite(units) || !Number.isFinite(price) || units <= 0 || price < 0) return null;
  const unitContribution = roundMoney(price - variableUnitCost);
  return {
    revenue: units * price,
    variableCost: units * variableUnitCost,
    contribution: roundMoney(unitContribution * units),
    unitContribution,
    marginPct: contributionMarginPct(price, unitContribution),
  };
}

export type SaleIssues = {
  general?: string;
  lines: Record<string, { recipeId?: string; units?: string; price?: string }>;
};

export const MAX_UNITS = 100_000;
export const MAX_PRICE = 10_000_000;

export function validateSale(lines: SaleDraftLine[]): SaleIssues {
  const issues: SaleIssues = { lines: {} };
  if (lines.length === 0) issues.general = "Agrega al menos un producto";
  for (const l of lines) {
    const e: SaleIssues["lines"][string] = {};
    if (!l.recipeId) e.recipeId = "Selecciona un producto";
    const units = Number(l.units);
    if (l.units.trim() === "" || !Number.isFinite(units) || units <= 0) e.units = "Escribe unidades mayores que 0";
    else if (units > MAX_UNITS) e.units = `Máximo ${MAX_UNITS.toLocaleString("es-VE")} unidades por línea`;
    const price = Number(l.price);
    if (l.price.trim() === "" || !Number.isFinite(price) || price < 0) e.price = "Escribe el precio neto (0 o más)";
    else if (price > MAX_PRICE) e.price = "Ese precio parece demasiado alto";
    if (e.recipeId || e.units || e.price) issues.lines[l.key] = e;
  }
  return issues;
}

export function hasSaleIssues(issues: SaleIssues): boolean {
  return Boolean(issues.general) || Object.keys(issues.lines).length > 0;
}
