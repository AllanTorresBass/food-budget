import type { ReactNode } from "react";
import { Banner, Panel, PanelTitle } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import type { StockSummary } from "@/lib/inventory";
import type { Currency } from "@/types";

function Term({
  label,
  value,
  hint,
  emphasis,
}: {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={
        emphasis
          ? "min-w-0 flex-1 rounded-lg border border-computed-border bg-computed px-4 py-3 shadow-[inset_3px_0_0_var(--c-primary)]"
          : "min-w-0 flex-1 rounded-lg border border-border bg-card px-4 py-3"
      }
    >
      <dt className={emphasis ? "text-xs font-semibold uppercase tracking-wide text-primary" : "text-xs font-semibold uppercase tracking-wide text-muted-foreground"}>
        {label}
      </dt>
      <dd className="num mt-1 truncate text-xl font-semibold tracking-tight text-foreground">{value}</dd>
      {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function Operator({ symbol, spoken }: { symbol: string; spoken: string }): ReactNode {
  return (
    <div className="flex items-center justify-center text-lg font-medium text-muted-foreground" aria-hidden="false">
      <span aria-hidden>{symbol}</span>
      <span className="sr-only">{spoken}</span>
    </div>
  );
}

export function CogsBridge({ summary, currency }: { summary: StockSummary; currency: Currency }) {
  const money = (n: number) => formatMoney(n, currency, 2);
  return (
    <Panel>
      <PanelTitle aside={<span className="text-xs text-muted-foreground">Periodo actual</span>}>
        Costo de ventas estimado
      </PanelTitle>
      <dl className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
        <Term label="Inventario inicial" value={money(0)} hint="Aún no se captura" />
        <Operator symbol="+" spoken="más" />
        <Term label="Compras" value={money(summary.purchaseValue)} hint="Valor pagado" />
        <Operator symbol="−" spoken="menos" />
        <Term label="Existencia final" value={money(summary.stockValue)} hint="Al costo actual" />
        <Operator symbol="=" spoken="igual a" />
        <Term label="COGS estimado" value={money(summary.cogs)} hint="Lo que costó vender" emphasis />
      </dl>
      {summary.cogs < 0 ? (
        <Banner tone="warn" className="mt-4">
          El COGS sale negativo: la existencia, valorada al costo actual, supera lo que registraste como
          comprado. Suele indicar costos que subieron o compras sin registrar.
        </Banner>
      ) : null}
    </Panel>
  );
}
