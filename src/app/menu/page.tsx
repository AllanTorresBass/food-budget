"use client";

import { Banner, Empty, PageHeader, Panel } from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";

type Quad = "estrella" | "caballo" | "puzzle" | "perro";

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function classify(popularity: number, contribution: number, popMed: number, contribMed: number): Quad {
  const highPop = popularity >= popMed;
  const highContrib = contribution >= contribMed;
  if (highPop && highContrib) return "estrella";
  if (highPop && !highContrib) return "caballo";
  if (!highPop && highContrib) return "puzzle";
  return "perro";
}

const LABELS: Record<Quad, { title: string; action: string }> = {
  estrella: { title: "Alta venta / alta contribución", action: "Proteger calidad y disponibilidad" },
  caballo: { title: "Alta venta / baja contribución", action: "Revisar gramaje, precio, proveedor, canal" },
  puzzle: { title: "Baja venta / alta contribución", action: "Mejorar visibilidad y recomendación" },
  perro: { title: "Baja venta / baja contribución", action: "Rediseñar, simplificar o retirar" },
};

export default function MenuPage() {
  const { state } = useCosting();

  const rows = state.recipes.map((r) => {
    const saleLines = state.sales.flatMap((s) => s.lines).filter((l) => l.recipeId === r.id);
    const units = saleLines.reduce((s, l) => s + l.units, 0);
    const contribution = saleLines.reduce((s, l) => s + l.contribution, 0);
    const avgPrice =
      units > 0
        ? saleLines.reduce((s, l) => s + l.netUnitPrice * l.units, 0) / units
        : state.prices.find((p) => p.recipeId === r.id)?.indicativePrice ?? 0;
    return { recipe: r, units, contribution, avgPrice };
  });

  const popMed = median(rows.map((r) => r.units));
  const contribMed = median(rows.map((r) => r.contribution));

  return (
    <div>
      <PageHeader
        title="Ingeniería de menú"
        subtitle="Cruza popularidad (unidades) y contribución. Trabaja con el mismo periodo y criterios consistentes."
      />
      <Banner>
        Medianas actuales — popularidad: {popMed} und · contribución: {formatMoney(contribMed, state.controlCurrency)}
      </Banner>

      <Panel className="mt-6">
        {rows.length === 0 ? (
          <Empty>Necesitas recetas y ventas para clasificar el menú.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-xs uppercase text-[var(--muted)]">
                  <th className="py-2">Producto</th>
                  <th>Unidades</th>
                  <th>Contribución</th>
                  <th>Precio ref.</th>
                  <th>Cuadrante</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const q = classify(row.units, row.contribution, popMed, contribMed);
                  return (
                    <tr key={row.recipe.id} className="border-b border-[var(--line)]/60">
                      <td className="py-3 font-medium">{row.recipe.name}</td>
                      <td>{row.units}</td>
                      <td>{formatMoney(row.contribution, state.controlCurrency)}</td>
                      <td>{formatMoney(row.avgPrice, state.controlCurrency)}</td>
                      <td>{LABELS[q].title}</td>
                      <td className="text-[var(--muted)]">{LABELS[q].action}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
