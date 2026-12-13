"use client";

import { FormEvent, useMemo, useState } from "react";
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
} from "@/components/ui";
import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import { useRendimiento } from "@/hooks/use-rendimiento";
import { formatMoney, formatPct } from "@/lib/format";
import type { YieldStage } from "@/types";

const STAGES: { value: YieldStage; label: string }[] = [
  { value: "limpieza", label: "Limpieza" },
  { value: "pelado", label: "Pelado" },
  { value: "deshuesado", label: "Deshuesado" },
  { value: "porcionado", label: "Porcionado" },
  { value: "coccion", label: "Cocción" },
  { value: "otro", label: "Otro" },
];

export default function RendimientoPage() {
  const { state, addYield, preview: previewYield } = useRendimiento();
  const [ingredientId, setIngredientId] = useState("");
  const [stage, setStage] = useState<YieldStage>("limpieza");
  const [grossQty, setGrossQty] = useState("1000");
  const [usableQty, setUsableQty] = useState("");
  const [purchaseCost, setPurchaseCost] = useState("");
  const [apply, setApply] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const preview = useMemo(() => {
    try {
      if (!grossQty || !usableQty || !purchaseCost) return null;
      const y = previewYield(Number(grossQty), Number(usableQty), Number(purchaseCost));
      return { merma: y.merma, rendimiento: y.rendimiento, uuc: y.usableUnitCost };
    } catch {
      return null;
    }
  }, [grossQty, usableQty, purchaseCost, previewYield]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      addYield({
        ingredientId,
        stage,
        grossQty: Number(grossQty),
        usableQty: Number(usableQty),
        purchaseCost: Number(purchaseCost),
        applyToIngredient: apply,
      });
      setUsableQty("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  return (
    <div>
      <PageHeader
        title="Rendimiento y merma"
        subtitle="Algunos ingredientes no se usan completos. Mide cada etapa por separado y evita aplicar la misma merma dos veces."
        actions={<TutorialEntry moduleHref="/rendimiento" />}
      />
      <Banner tone="warn">
        Ojo con la doble merma: si activas “usar costo aprovechable” en el insumo, no vuelvas a descontar esa merma en la receta.
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 text-xl font-semibold">Nueva medición</h2>
          {state.ingredients.length === 0 ? (
            <Empty action={<TutorialWhyLink moduleHref="/insumos" />}>
              Primero registra insumos en el catálogo.
            </Empty>
          ) : (
            <form className="grid gap-3" onSubmit={onSubmit}>
              <Field label="Insumo">
                <Select className="input-manual" required value={ingredientId} onChange={(e) => setIngredientId(e.target.value)}>
                  <option value="">Seleccionar…</option>
                  {state.ingredients.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.baseUnit})
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Etapa">
                <Select className="input-manual" value={stage} onChange={(e) => setStage(e.target.value as YieldStage)}>
                  {STAGES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Cantidad comprada / bruta">
                  <Input className="input-manual" type="number" min="0" step="any" required value={grossQty} onChange={(e) => setGrossQty(e.target.value)} />
                </Field>
                <Field label="Cantidad aprovechable">
                  <Input className="input-manual" type="number" min="0" step="any" required value={usableQty} onChange={(e) => setUsableQty(e.target.value)} />
                </Field>
              </div>
              <Field label={`Costo de compra (${state.controlCurrency})`}>
                <Input className="input-manual" type="number" min="0" step="any" required value={purchaseCost} onChange={(e) => setPurchaseCost(e.target.value)} />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={apply} onChange={(e) => setApply(e.target.checked)} />
                Aplicar costo aprovechable al insumo (una sola vez)
              </label>
              {preview ? (
                <div className="grid grid-cols-3 gap-2">
                  <Computed label="Merma" value={formatPct(preview.merma)} />
                  <Computed label="Rendimiento" value={formatPct(preview.rendimiento)} />
                  <Computed label="Costo aprovechable" value={formatMoney(preview.uuc, state.controlCurrency)} />
                </div>
              ) : null}
              {error ? <p className="text-sm text-red-700">{error}</p> : null}
              <Button type="submit">Guardar medición</Button>
            </form>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 text-xl font-semibold">Historial</h2>
          {state.yields.length === 0 ? (
            <Empty>Sin mediciones todavía.</Empty>
          ) : (
            <ul className="space-y-3">
              {state.yields.map((y) => {
                const ing = state.ingredients.find((i) => i.id === y.ingredientId);
                return (
                  <li key={y.id} className="rounded-xl border border-border p-3 text-sm">
                    <p className="font-semibold">
                      {ing?.name ?? "Insumo"} · {y.stage}
                    </p>
                    <p className="text-muted-foreground">
                      {y.grossQty} → {y.usableQty} · merma {formatPct(y.mermaPct)} · rend.{" "}
                      {formatPct(y.rendimientoPct)}
                    </p>
                    <p className="mt-1 font-mono text-xs text-primary">
                      {formatMoney(y.usableUnitCost, state.controlCurrency)} / unidad aprovechable
                    </p>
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
