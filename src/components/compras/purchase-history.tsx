"use client";

import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, Empty, Input, Panel, PanelTitle } from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatDate, formatMoney, formatQty } from "@/lib/format";
import { purchaseTotalControl, toBsPerUsd } from "@/lib/purchases";
import type { Purchase } from "@/types";

const PAGE_SIZE = 8;

export function PurchaseHistory() {
  const { state } = useCosting();
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const names = useMemo(
    () => new Map(state.ingredients.map((i) => [i.id, i])),
    [state.ingredients],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...state.purchases].sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));
    if (!q) return sorted;
    return sorted.filter(
      (p) =>
        (p.supplier ?? "").toLowerCase().includes(q) ||
        p.lines.some((l) => (names.get(l.ingredientId)?.name ?? "").toLowerCase().includes(q)),
    );
  }, [state.purchases, query, names]);

  const shown = filtered.slice(0, visible);

  return (
    <Panel>
      <PanelTitle aside={<span className="text-sm text-muted-foreground">{state.purchases.length} en total</span>}>
        Historial
      </PanelTitle>

      {state.purchases.length === 0 ? (
        <Empty>
          Aún no hay compras. Cuando registres la primera, aquí verás el proveedor, la tasa usada y cómo
          cambió el costo de cada insumo.
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              aria-label="Buscar compra"
              placeholder="Buscar por proveedor o insumo"
              className="pl-9"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
            />
          </div>

          {filtered.length === 0 ? (
            <Empty>Ninguna compra coincide con &ldquo;{query}&rdquo;.</Empty>
          ) : (
            <ul className="flex flex-col gap-2">
              {shown.map((p) => (
                <PurchaseCard
                  key={p.id}
                  purchase={p}
                  control={state.controlCurrency}
                  nameOf={(id) => names.get(id)?.name ?? "Insumo eliminado"}
                  unitOf={(id) => names.get(id)?.baseUnit ?? "unit"}
                />
              ))}
            </ul>
          )}

          {filtered.length > visible ? (
            <Button variant="secondary" className="self-center" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
              Mostrar más ({filtered.length - visible})
            </Button>
          ) : null}
        </div>
      )}
    </Panel>
  );
}

function PurchaseCard({
  purchase: p,
  control,
  nameOf,
  unitOf,
}: {
  purchase: Purchase;
  control: Purchase["invoiceCurrency"];
  nameOf: (id: string) => string;
  unitOf: (id: string) => "g" | "ml" | "unit";
}) {
  const natural = toBsPerUsd(p.invoiceCurrency, control, p.exchangeRate);
  const total = purchaseTotalControl(p);
  return (
    <li>
      <details className="group rounded-lg border border-border bg-card open:bg-muted/30">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg p-3 [&::-webkit-details-marker]:hidden">
          <ChevronRight
            className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{p.supplier || "Sin proveedor"}</p>
            <p className="text-xs text-muted-foreground">
              {formatDate(p.purchasedAt, true)} · {p.lines.length} línea{p.lines.length === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="num text-sm font-semibold text-foreground">{formatMoney(total, control, 2)}</span>
            {natural != null ? <Badge>{p.invoiceCurrency} · {natural.toFixed(2)} Bs/USD</Badge> : null}
          </div>
        </summary>

        <div className="border-t border-border px-3 pb-3 pt-2">
          {natural != null ? (
            <p className="mb-2 text-xs text-muted-foreground">
              Tasa {natural.toFixed(4)} Bs. por USD
              {p.rateSource ? ` · Fuente: ${p.rateSource}` : " · Sin fuente registrada"}
            </p>
          ) : null}
          <ul className="flex flex-col divide-y divide-border">
            {p.lines.map((l) => (
              <li key={l.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate text-foreground">{nameOf(l.ingredientId)}</p>
                  <p className="num text-xs text-muted-foreground">{formatQty(l.qty, unitOf(l.ingredientId))}</p>
                </div>
                <div className="num text-right">
                  <p className="text-foreground">{formatMoney(l.lineTotalControl, control, 2)}</p>
                  {p.invoiceCurrency !== control ? (
                    <p className="text-xs text-muted-foreground">
                      {formatMoney(l.lineTotalOriginal, p.invoiceCurrency, 2)}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </li>
  );
}
