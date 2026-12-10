"use client";

import { Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useToast } from "@/components/toast";
import {
  Banner,
  Button,
  Empty,
  Field,
  Input,
  PageHeader,
  Panel,
  PanelTitle,
  Skeleton,
  Stat,
} from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";
import { roundMoney } from "@/lib/formulas";

export default function GastosPage() {
  const { state, hydrated, addIndirect, deleteIndirect } = useCosting();
  const { toast } = useToast();
  const control = state.controlCurrency;

  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [allocationBase, setAllocationBase] = useState("mes");
  const [covers, setCovers] = useState("");
  const [error, setError] = useState<string | null>(null);

  const total = roundMoney(state.indirectExpenses.reduce((s, e) => s + e.amount, 0));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const trimmed = label.trim();
      if (!trimmed) throw new Error("Indica el nombre del gasto");
      const value = Number(amount);
      if (!(value > 0)) throw new Error("El monto debe ser mayor que cero");
      addIndirect({
        label: trimmed,
        amount: value,
        allocationBase: allocationBase.trim() || "mes",
        covers: covers.trim() || "operación general",
      });
      toast("Gasto registrado");
      setLabel("");
      setAmount("");
      setCovers("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operación"
        title="Gastos indirectos"
        subtitle="Alquiler, servicios, software: un solo lugar por gasto. No los metas también dentro de la ficha del plato."
      />

      {!hydrated ? (
        <Skeleton className="h-64" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat label="Gastos registrados" value={state.indirectExpenses.length} />
            <Stat label="Total periodo" value={formatMoney(total, control, 2)} hint={control} />
          </div>

          <Banner tone="warn">
            Un gasto indirecto se asigna una vez (por mes, por hora de cocina, por plato). Si también lo
            sumas como “otro directo” en Precio, lo estás contando dos veces.
          </Banner>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
            <Panel className="h-fit xl:sticky xl:top-6">
              <PanelTitle>Nuevo gasto</PanelTitle>
              <form className="flex flex-col gap-4" onSubmit={onSubmit}>
                <Field label="Concepto">
                  <Input
                    className="input-manual"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Alquiler cocina, luz, internet…"
                  />
                </Field>
                <Field label={`Monto (${control})`}>
                  <Input
                    className="input-manual num"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </Field>
                <Field label="Base de asignación" hint="Mes, hora de cocina, % de ventas…">
                  <Input
                    className="input-manual"
                    value={allocationBase}
                    onChange={(e) => setAllocationBase(e.target.value)}
                  />
                </Field>
                <Field label="Qué cubre" hint="Para no duplicarlo en otro módulo.">
                  <Input
                    className="input-manual"
                    value={covers}
                    onChange={(e) => setCovers(e.target.value)}
                    placeholder="Local completo, producción…"
                  />
                </Field>
                {error ? (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                ) : null}
                <Button type="submit">Guardar gasto</Button>
              </form>
            </Panel>

            <Panel>
              <PanelTitle>Listado</PanelTitle>
              {state.indirectExpenses.length === 0 ? (
                <Empty>Aún no hay gastos indirectos. Empieza por alquiler o servicios del periodo.</Empty>
              ) : (
                <ul className="divide-y divide-border">
                  {state.indirectExpenses.map((row) => (
                    <li key={row.id} className="flex items-start justify-between gap-3 py-3">
                      <div>
                        <p className="font-medium text-foreground">{row.label}</p>
                        <p className="text-xs text-muted-foreground">
                          Base: {row.allocationBase} · Cubre: {row.covers}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="num text-sm font-semibold">
                          {formatMoney(row.amount, control, 2)}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Eliminar ${row.label}`}
                          onClick={() => {
                            deleteIndirect(row.id);
                            toast("Gasto eliminado");
                          }}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
