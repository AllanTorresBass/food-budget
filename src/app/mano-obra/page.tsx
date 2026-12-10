"use client";

import { FormEvent, useState } from "react";
import {
  Banner,
  Button,
  Computed,
  Empty,
  Field,
  Input,
  PageHeader,
  Panel,
} from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";
import { productiveHourCost, roundMoney } from "@/lib/formulas";

export default function ManoObraPage() {
  const { state, addLaborRate } = useCosting();
  const [label, setLabel] = useState("Dueño / producción");
  const [comp, setComp] = useState("300");
  const [hours, setHours] = useState("100");
  const [error, setError] = useState<string | null>(null);

  let preview: number | null = null;
  try {
    preview = roundMoney(productiveHourCost(Number(comp), Number(hours)));
  } catch {
    preview = null;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      addLaborRate({
        label: label.trim(),
        periodCompensation: Number(comp),
        productiveHours: Number(hours),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  return (
    <div>
      <PageHeader
        title="Mano de obra y productividad"
        subtitle="Que el dueño no se pague un salario formal no significa que su trabajo sea gratuito. Usa horas productivas, no el calendario completo."
      />
      <Banner tone="warn">
        Si el negocio solo parece rentable porque el dueño trabaja gratis, todavía no conoces su rentabilidad económica.
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <form className="grid gap-3" onSubmit={onSubmit}>
            <Field label="Etiqueta">
              <Input className="input-manual" value={label} onChange={(e) => setLabel(e.target.value)} />
            </Field>
            <Field label={`Remuneración objetivo del periodo (${state.controlCurrency})`}>
              <Input className="input-manual" type="number" min="0" step="any" value={comp} onChange={(e) => setComp(e.target.value)} />
            </Field>
            <Field label="Horas productivas del periodo">
              <Input className="input-manual" type="number" min="0.01" step="any" value={hours} onChange={(e) => setHours(e.target.value)} />
            </Field>
            {preview != null ? (
              <Computed label="Costo / hora productiva" value={formatMoney(preview, state.controlCurrency)} />
            ) : null}
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <Button type="submit">Guardar tarifa</Button>
          </form>
        </Panel>
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Tarifas</h2>
          {state.laborRates.length === 0 ? (
            <Empty>Sin tarifas. Define al menos una para valorar el tiempo en el precio.</Empty>
          ) : (
            <ul className="space-y-3">
              {state.laborRates.map((r) => (
                <li key={r.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                  <p className="font-semibold">{r.label}</p>
                  <p className="text-[var(--muted)]">
                    {formatMoney(r.periodCompensation, state.controlCurrency)} ÷ {r.productiveHours} h
                  </p>
                  <p className="mt-1 text-lg font-semibold text-[var(--accent)]">
                    {formatMoney(r.hourCost, state.controlCurrency)} / h
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
