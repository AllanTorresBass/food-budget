import type { CostingState } from "@/types";

function escapeCell(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  if (/[",\n\r]/.test(raw)) return `"${raw.replace(/"/g, '""')}"`;
  return raw;
}

function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const lines = [headers.map(escapeCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCell).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export function exportPurchasesCsv(state: CostingState): string {
  const rows: (string | number)[][] = [];
  for (const p of state.purchases) {
    for (const line of p.lines) {
      const ing = state.ingredients.find((i) => i.id === line.ingredientId);
      rows.push([
        p.purchasedAt,
        p.supplier ?? "",
        p.invoiceCurrency,
        p.exchangeRate,
        p.rateSource ?? "",
        ing?.name ?? line.ingredientId,
        line.qty,
        line.unitPriceOriginal,
        line.lineTotalOriginal,
        line.lineTotalControl,
      ]);
    }
  }
  return toCsv(
    [
      "fecha",
      "proveedor",
      "moneda_factura",
      "tasa",
      "fuente_tasa",
      "insumo",
      "cantidad",
      "precio_unit_original",
      "total_original",
      "total_control",
    ],
    rows,
  );
}

export function exportRecipesCsv(state: CostingState): string {
  const rows: (string | number)[][] = [];
  for (const r of state.recipes) {
    for (const line of r.lines) {
      const ing = state.ingredients.find((i) => i.id === line.ingredientId);
      rows.push([
        r.name,
        r.version,
        r.portions,
        r.totalCost,
        r.portionCost,
        ing?.name ?? line.ingredientId,
        line.qtyUsed,
        line.unitCostSnapshot,
        line.lineCost,
      ]);
    }
  }
  return toCsv(
    [
      "receta",
      "version",
      "porciones",
      "costo_total",
      "costo_porcion",
      "insumo",
      "cantidad",
      "costo_unitario",
      "costo_linea",
    ],
    rows,
  );
}

export function exportVariancesCsv(state: CostingState): string {
  const rows = state.variances.map((v) => {
    const ing = state.ingredients.find((i) => i.id === v.ingredientId);
    return [
      v.periodStart,
      v.periodEnd,
      ing?.name ?? v.ingredientId,
      v.theoreticalQty,
      v.actualQty,
      v.qtyDiff,
      v.pctDiff,
      v.valueDiff,
      v.rootCause ?? "",
      v.correctiveAction ?? "",
      v.ownerName ?? "",
    ];
  });
  return toCsv(
    [
      "inicio",
      "fin",
      "insumo",
      "teorico",
      "real",
      "diff_qty",
      "diff_pct",
      "diff_valor",
      "causa",
      "accion",
      "responsable",
    ],
    rows,
  );
}

export function downloadTextFile(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
