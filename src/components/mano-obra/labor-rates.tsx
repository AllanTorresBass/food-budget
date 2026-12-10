"use client";

import { ArrowRight, Trash2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/toast";
import { ConfirmButton, Empty, Panel, PanelTitle, linkButtonClass } from "@/components/ui";
import { useManoObra } from "@/hooks/use-mano-obra";
import { formatMoney } from "@/lib/format";

export function LaborRates() {
  const { state, deleteLaborRate } = useManoObra();
  const { toast } = useToast();
  const control = state.controlCurrency;
  const max = state.laborRates.reduce((m, r) => Math.max(m, r.hourCost), 0);

  return (
    <Panel>
      <PanelTitle aside={<span className="text-sm text-muted-foreground">{state.laborRates.length} en total</span>}>
        Tarifas guardadas
      </PanelTitle>

      {state.laborRates.length === 0 ? (
        <Empty>
          Aún no tienes tarifas. Guarda la primera para poder valorar el tiempo en el precio de cada receta.
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-3">
            {state.laborRates.map((r) => (
              <li key={r.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{r.label}</p>
                    <p className="num mt-0.5 text-xs text-muted-foreground">
                      {formatMoney(r.periodCompensation, control, 2)} ÷ {r.productiveHours} h
                    </p>
                  </div>
                  <p className="num shrink-0 text-right text-lg font-semibold text-primary">
                    {formatMoney(r.hourCost, control, 2)}
                    <span className="font-sans text-xs font-normal text-muted-foreground"> / h</span>
                  </p>
                </div>
                <div
                  className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`Frente a la tarifa más alta: ${max > 0 ? Math.round((r.hourCost / max) * 100) : 0}%`}
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${max > 0 ? (r.hourCost / max) * 100 : 0}%` }} />
                </div>
                <div className="mt-2 flex justify-end">
                  <ConfirmButton
                    label="Eliminar"
                    ariaLabel={`Eliminar tarifa ${r.label}`}
                    icon={<Trash2 className="size-4" aria-hidden />}
                    onConfirm={() => {
                      try {
                        deleteLaborRate(r.id);
                        toast("Tarifa eliminada");
                      } catch (err) {
                        toast(err instanceof Error ? err.message : "No se pudo eliminar", "error");
                      }
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <Link href="/precio" className={`${linkButtonClass.secondary} self-start`}>
            Usar en el precio
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </Panel>
  );
}
