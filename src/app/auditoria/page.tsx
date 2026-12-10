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
  Select,
  Textarea,
} from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney, formatPct } from "@/lib/format";
import { consumptionVariance, roundMoney, varianceValue } from "@/lib/formulas";

export default function AuditoriaPage() {
  const { state, addVariance } = useCosting();
  const [ingredientId, setIngredientId] = useState("");
  const [theoretical, setTheoretical] = useState("");
  const [actual, setActual] = useState("");
  const [rootCause, setRootCause] = useState("");
  const [action, setAction] = useState("");
  const [owner, setOwner] = useState("");
  const [error, setError] = useState<string | null>(null);

  const ing = state.ingredients.find((i) => i.id === ingredientId);
  let preview = null as null | { qty: number; pct: number; value: number };
  try {
    if (theoretical && actual && ing) {
      const v = consumptionVariance(Number(actual), Number(theoretical));
      preview = {
        qty: roundMoney(v.qty),
        pct: Number.isFinite(v.pct) ? roundMoney(v.pct, 2) : 0,
        value: roundMoney(varianceValue(v.qty, ing.unitCost)),
      };
    }
  } catch {
    preview = null;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!ingredientId || !ing) throw new Error("Selecciona un insumo");
      addVariance({
        ingredientId,
        theoreticalQty: Number(theoretical),
        actualQty: Number(actual),
        unitCost: ing.unitCost,
        rootCause: rootCause || undefined,
        correctiveAction: action || undefined,
        ownerName: owner || undefined,
      });
      setTheoretical("");
      setActual("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  return (
    <div>
      <PageHeader
        title="Auditoría teórico vs real"
        subtitle="Teórico = ventas × ficha. Real = inventario y movimientos. Una diferencia no es automáticamente robo: valida el dato, identifica la causa, corrige el proceso."
      />
      <Banner tone="warn">
        Causas frecuentes: porciones mayores, ficha desactualizada, mermas no documentadas, cortesías, errores de conteo.
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <form className="grid gap-3" onSubmit={onSubmit}>
            <Field label="Insumo crítico">
              <Select className="input-manual" value={ingredientId} onChange={(e) => setIngredientId(e.target.value)}>
                <option value="">Seleccionar…</option>
                {state.ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Consumo teórico">
                <Input className="input-manual" type="number" step="any" value={theoretical} onChange={(e) => setTheoretical(e.target.value)} />
              </Field>
              <Field label="Consumo real">
                <Input className="input-manual" type="number" step="any" value={actual} onChange={(e) => setActual(e.target.value)} />
              </Field>
            </div>
            {preview ? (
              <div className="grid grid-cols-3 gap-2">
                <Computed label="Diff cantidad" value={String(preview.qty)} />
                <Computed label="Diff %" value={formatPct(preview.pct)} />
                <Computed label="Diff valor" value={formatMoney(preview.value, state.controlCurrency)} />
              </div>
            ) : null}
            <Field label="Causa probable">
              <Textarea className="input-manual" rows={2} value={rootCause} onChange={(e) => setRootCause(e.target.value)} />
            </Field>
            <Field label="Acción correctiva">
              <Textarea className="input-manual" rows={2} value={action} onChange={(e) => setAction(e.target.value)} />
            </Field>
            <Field label="Responsable">
              <Input className="input-manual" value={owner} onChange={(e) => setOwner(e.target.value)} />
            </Field>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <Button type="submit">Registrar desviación</Button>
          </form>
        </Panel>
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Desviaciones</h2>
          {state.variances.length === 0 ? (
            <Empty>Sin auditorías registradas.</Empty>
          ) : (
            <ul className="space-y-3 text-sm">
              {state.variances.map((v) => {
                const i = state.ingredients.find((x) => x.id === v.ingredientId);
                return (
                  <li key={v.id} className="rounded-xl border border-[var(--line)] p-3">
                    <p className="font-semibold">{i?.name}</p>
                    <p className="text-[var(--muted)]">
                      Teórico {v.theoreticalQty} · real {v.actualQty} · {formatPct(v.pctDiff)} ·{" "}
                      {formatMoney(v.valueDiff, state.controlCurrency)}
                    </p>
                    {v.rootCause ? <p className="mt-1">Causa: {v.rootCause}</p> : null}
                    {v.correctiveAction ? <p>Acción: {v.correctiveAction}</p> : null}
                    {v.ownerName ? <p className="text-xs text-[var(--muted)]">Dueño: {v.ownerName}</p> : null}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
