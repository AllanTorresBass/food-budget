"use client";

import { ChevronRight, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import { Badge, Button, ConfirmButton, Empty, Panel, PanelTitle, Select } from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatDate, formatMoney } from "@/lib/format";
import { CHANNEL_LABELS, CHANNEL_ORDER, channelLabel, saleContribution, saleRevenue, saleUnits } from "@/lib/sales";
import type { SalesChannel } from "@/types";

const PAGE_SIZE = 8;

export function SalesHistory() {
  const { state, deleteSale } = useCosting();
  const { toast } = useToast();
  const control = state.controlCurrency;
  const [channel, setChannel] = useState<"all" | SalesChannel>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const recipes = useMemo(() => new Map(state.recipes.map((r) => [r.id, r.name])), [state.recipes]);
  const usedChannels = useMemo(
    () => CHANNEL_ORDER.filter((c) => state.sales.some((s) => s.channel === c)),
    [state.sales],
  );
  const filtered = useMemo(
    () =>
      [...state.sales]
        .sort((a, b) => b.soldAt.localeCompare(a.soldAt))
        .filter((s) => channel === "all" || s.channel === channel),
    [state.sales, channel],
  );
  const shown = filtered.slice(0, visible);

  return (
    <Panel>
      <PanelTitle aside={<span className="text-sm text-muted-foreground">{state.sales.length} en total</span>}>
        Historial
      </PanelTitle>

      {state.sales.length === 0 ? (
        <Empty>
          Aún no hay ventas. Cuando registres la primera verás cuánto te deja cada producto después de su costo
          variable.
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {usedChannels.length > 1 ? (
            <Select
              aria-label="Filtrar por canal"
              value={channel}
              onChange={(e) => {
                setChannel(e.target.value as "all" | SalesChannel);
                setVisible(PAGE_SIZE);
              }}
            >
              <option value="all">Todos los canales</option>
              {usedChannels.map((c) => (
                <option key={c} value={c}>
                  {CHANNEL_LABELS[c]}
                </option>
              ))}
            </Select>
          ) : null}

          <ul className="flex flex-col gap-2">
            {shown.map((s) => {
              const contribution = saleContribution(s);
              const units = saleUnits(s);
              return (
                <li key={s.id}>
                  <details className="group rounded-lg border border-border bg-card open:bg-muted/30">
                    <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg p-3 [&::-webkit-details-marker]:hidden">
                      <ChevronRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {s.lines.length === 1
                            ? (recipes.get(s.lines[0].recipeId) ?? "Receta eliminada")
                            : `${s.lines.length} productos`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(s.soldAt, true)} · {units.toLocaleString("es-VE")} u · {channelLabel(s.channel)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="num text-sm font-semibold text-foreground">
                          {formatMoney(saleRevenue(s), control, 2)}
                        </span>
                        <Badge tone={contribution < 0 ? "danger" : "primary"}>
                          contrib. {formatMoney(contribution, control, 2)}
                        </Badge>
                      </div>
                    </summary>
                    <div className="border-t border-border px-3 pb-3 pt-2">
                      <ul className="flex flex-col divide-y divide-border">
                        {s.lines.map((l) => (
                          <li key={l.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                            <div className="min-w-0">
                              <p className="truncate text-foreground">{recipes.get(l.recipeId) ?? "Receta eliminada"}</p>
                              <p className="num text-xs text-muted-foreground">
                                {l.units} × {formatMoney(l.netUnitPrice, control, 2)} · costo{" "}
                                {formatMoney(l.variableCostSnapshot, control)}
                              </p>
                            </div>
                            <p className={`num shrink-0 ${l.contribution < 0 ? "text-destructive" : "text-foreground"}`}>
                              {formatMoney(l.contribution, control, 2)}
                            </p>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 flex justify-end">
                        <ConfirmButton
                          label="Eliminar"
                          ariaLabel={`Eliminar venta del ${formatDate(s.soldAt, true)}`}
                          icon={<Trash2 className="size-4" aria-hidden />}
                          onConfirm={() => {
                            try {
                              deleteSale(s.id);
                              toast("Venta eliminada");
                            } catch (err) {
                              toast(err instanceof Error ? err.message : "No se pudo eliminar", "error");
                            }
                          }}
                        />
                      </div>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>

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
