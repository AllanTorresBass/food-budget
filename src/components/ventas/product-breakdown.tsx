"use client";

import { Badge, Panel, PanelTitle } from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney, formatPct } from "@/lib/format";
import { channelLabel, summarizeByChannel, summarizeByProduct } from "@/lib/sales";

export function ProductBreakdown() {
  const { state } = useCosting();
  const control = state.controlCurrency;
  if (state.sales.length === 0) return null;

  const products = summarizeByProduct(state.sales);
  const channels = summarizeByChannel(state.sales);
  const maxContribution = Math.max(...products.map((p) => Math.abs(p.contribution)), 0.0001);
  const totalRevenue = channels.reduce((s, c) => s + c.revenue, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel>
        <PanelTitle>Qué te deja cada producto</PanelTitle>
        <ul className="flex flex-col gap-4">
          {products.map((p) => {
            const name = state.recipes.find((r) => r.id === p.recipeId)?.name ?? "Receta eliminada";
            const negative = p.contribution < 0;
            return (
              <li key={p.recipeId}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-medium text-foreground">{name}</p>
                  <p className={`num shrink-0 text-sm font-semibold ${negative ? "text-destructive" : "text-foreground"}`}>
                    {formatMoney(p.contribution, control, 2)}
                  </p>
                </div>
                <div
                  className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`Contribución de ${name}: ${formatMoney(p.contribution, control, 2)}`}
                >
                  <div
                    className={`h-full rounded-full ${negative ? "bg-destructive" : "bg-primary"}`}
                    style={{ width: `${(Math.abs(p.contribution) / maxContribution) * 100}%` }}
                  />
                </div>
                <p className="num mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                  <span>{p.units.toLocaleString("es-VE")} u vendidas</span>
                  <span>·</span>
                  <span>{formatMoney(p.revenue, control, 2)} netos</span>
                  {p.marginPct != null ? <Badge tone={negative ? "danger" : "neutral"}>{formatPct(p.marginPct, 0)}</Badge> : null}
                </p>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel>
        <PanelTitle>Por canal</PanelTitle>
        <ul className="flex flex-col divide-y divide-border">
          {channels.map((c) => (
            <li key={c.channel} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{channelLabel(c.channel)}</p>
                <p className="num text-xs text-muted-foreground">
                  {totalRevenue > 0 ? formatPct((c.revenue / totalRevenue) * 100, 0) : "—"} de la venta neta
                </p>
              </div>
              <div className="num text-right">
                <p className="text-sm font-semibold text-foreground">{formatMoney(c.revenue, control, 2)}</p>
                <p className="text-xs text-muted-foreground">contrib. {formatMoney(c.contribution, control, 2)}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          La contribución es antes de gastos fijos y de tu trabajo. Compárala con lo que necesitas cubrir cada
          mes antes de llamarla ganancia.
        </p>
      </Panel>
    </div>
  );
}
