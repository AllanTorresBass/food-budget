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
import { useCosting } from "@/lib/costing-context";
import { formatMoney, formatPct } from "@/lib/format";
import { priceFromMarginAndFees, roundMoney } from "@/lib/formulas";
import type { SalesChannel } from "@/lib/local-costing";

const CHANNELS: { value: SalesChannel; label: string }[] = [
  { value: "mostrador", label: "Mostrador / presencial" },
  { value: "retiro", label: "Retiro" },
  { value: "delivery_propio", label: "Delivery propio" },
  { value: "plataforma", label: "Plataforma / app" },
  { value: "evento", label: "Evento" },
  { value: "otro", label: "Otro" },
];

export default function PrecioPage() {
  const { state, savePrice } = useCosting();
  const [recipeId, setRecipeId] = useState("");
  const [packaging, setPackaging] = useState("0");
  const [other, setOther] = useState("0");
  const [labor, setLabor] = useState("0");
  const [margin, setMargin] = useState("40");
  const [channel, setChannel] = useState<SalesChannel>("mostrador");
  const [fee, setFee] = useState("0");
  const [error, setError] = useState<string | null>(null);

  const recipe = state.recipes.find((r) => r.id === recipeId);

  const preview = useMemo(() => {
    if (!recipe) return null;
    try {
      const direct = roundMoney(
        recipe.portionCost + Number(packaging) + Number(other) + Number(labor),
      );
      const price = roundMoney(priceFromMarginAndFees(direct, Number(margin), Number(fee)));
      return { direct, price, contribution: roundMoney(price - direct) };
    } catch {
      return null;
    }
  }, [recipe, packaging, other, labor, margin, fee]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!recipeId) throw new Error("Selecciona una receta");
      savePrice({
        recipeId,
        packagingPerPortion: Number(packaging),
        otherDirectPerPortion: Number(other),
        laborPerPortion: Number(labor),
        targetMarginPct: Number(margin),
        channel,
        channelFeePct: Number(fee),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  return (
    <div>
      <PageHeader
        title="Mi precio"
        subtitle="Margen ≠ multiplicar por tres. Precio = costo ÷ (1 − margen − cargos %). La contribución no es utilidad neta."
      />
      <Banner tone="warn">
        Antes de aceptar el precio: ¿ingredientes reales? ¿empaque? ¿comisiones? ¿el mercado lo acepta? ¿cubre gastos generales y tu trabajo?
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Escenario de precio</h2>
          {state.recipes.length === 0 ? (
            <Empty>Necesitas al menos una receta costeada.</Empty>
          ) : (
            <form className="grid gap-3" onSubmit={onSubmit}>
              <Field label="Receta">
                <Select className="input-manual" required value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
                  <option value="">Seleccionar…</option>
                  {state.recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({formatMoney(r.portionCost, state.controlCurrency)}/porción)
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Empaque / porción">
                  <Input className="input-manual" type="number" min="0" step="any" value={packaging} onChange={(e) => setPackaging(e.target.value)} />
                </Field>
                <Field label="Otros costos directos">
                  <Input className="input-manual" type="number" min="0" step="any" value={other} onChange={(e) => setOther(e.target.value)} />
                </Field>
                <Field label="Mano de obra / porción">
                  <Input className="input-manual" type="number" min="0" step="any" value={labor} onChange={(e) => setLabor(e.target.value)} />
                </Field>
                <Field label="Margen objetivo %">
                  <Input className="input-manual" type="number" min="0" max="99.99" step="any" value={margin} onChange={(e) => setMargin(e.target.value)} />
                </Field>
                <Field label="Canal">
                  <Select className="input-manual" value={channel} onChange={(e) => setChannel(e.target.value as SalesChannel)}>
                    {CHANNELS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Cargo canal %">
                  <Input className="input-manual" type="number" min="0" max="99.99" step="any" value={fee} onChange={(e) => setFee(e.target.value)} />
                </Field>
              </div>
              {preview ? (
                <div className="grid grid-cols-3 gap-2">
                  <Computed label="Costo directo" value={formatMoney(preview.direct, state.controlCurrency)} />
                  <Computed label="Precio orientativo" value={formatMoney(preview.price, state.controlCurrency)} />
                  <Computed label="Contribución est." value={formatMoney(preview.contribution, state.controlCurrency)} />
                </div>
              ) : null}
              {error ? <p className="text-sm text-red-700">{error}</p> : null}
              <Button type="submit">Guardar escenario</Button>
            </form>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Escenarios guardados</h2>
          {state.prices.length === 0 ? (
            <Empty>Sin escenarios todavía.</Empty>
          ) : (
            <ul className="space-y-3">
              {state.prices.map((p) => {
                const r = state.recipes.find((x) => x.id === p.recipeId);
                return (
                  <li key={p.id} className="rounded-xl border border-[var(--line)] p-4 text-sm">
                    <p className="font-semibold">{r?.name ?? "Receta"} · {p.channel}</p>
                    <p className="text-[var(--muted)]">
                      Margen {formatPct(p.targetMarginPct)} · fee {formatPct(p.channelFeePct)}
                    </p>
                    <p className="mt-2 text-xl font-semibold text-[var(--accent)]">
                      {formatMoney(p.indicativePrice, state.controlCurrency)}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Directo {formatMoney(p.directCost, state.controlCurrency)} · contribución{" "}
                      {formatMoney(p.contribution, state.controlCurrency)}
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
