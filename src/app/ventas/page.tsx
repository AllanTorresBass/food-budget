"use client";

import { FormEvent, useState } from "react";
import {
  Banner,
  Button,
  Empty,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
} from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";
import type { SalesChannel } from "@/lib/local-costing";

export default function VentasPage() {
  const { state, addSale } = useCosting();
  const [recipeId, setRecipeId] = useState("");
  const [units, setUnits] = useState("1");
  const [price, setPrice] = useState("");
  const [channel, setChannel] = useState<SalesChannel>("mostrador");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (!recipeId) throw new Error("Selecciona un producto");
      addSale({
        channel,
        lines: [{ recipeId, units: Number(units), netUnitPrice: Number(price) }],
      });
      setUnits("1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  const totalContribution = state.sales
    .flatMap((s) => s.lines)
    .reduce((sum, l) => sum + l.contribution, 0);

  return (
    <div>
      <PageHeader
        title="Ventas y contribución"
        subtitle="Contribución unitaria = precio neto − costo variable. Usa datos del mismo periodo para comparar productos."
      />
      <Banner>
        Total contribución acumulada:{" "}
        <strong>{formatMoney(totalContribution, state.controlCurrency)}</strong> (antes de gastos fijos).
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <form className="grid gap-3" onSubmit={onSubmit}>
            <Field label="Producto / receta">
              <Select className="input-manual" value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
                <option value="">Seleccionar…</option>
                {state.recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Canal">
              <Select className="input-manual" value={channel} onChange={(e) => setChannel(e.target.value as SalesChannel)}>
                <option value="mostrador">Mostrador</option>
                <option value="plataforma">Plataforma</option>
                <option value="delivery_propio">Delivery propio</option>
                <option value="retiro">Retiro</option>
                <option value="evento">Evento</option>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Unidades">
                <Input className="input-manual" type="number" min="0.01" step="any" value={units} onChange={(e) => setUnits(e.target.value)} />
              </Field>
              <Field label={`Precio neto unitario (${state.controlCurrency})`}>
                <Input className="input-manual" type="number" min="0" step="any" required value={price} onChange={(e) => setPrice(e.target.value)} />
              </Field>
            </div>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <Button type="submit">Registrar venta</Button>
          </form>
        </Panel>
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Historial</h2>
          {state.sales.length === 0 ? (
            <Empty>Sin ventas.</Empty>
          ) : (
            <ul className="space-y-3 text-sm">
              {state.sales.map((s) => (
                <li key={s.id} className="rounded-xl border border-[var(--line)] p-3">
                  <p className="font-semibold">{s.channel}</p>
                  {s.lines.map((l) => {
                    const r = state.recipes.find((x) => x.id === l.recipeId);
                    return (
                      <p key={l.id} className="text-[var(--muted)]">
                        {r?.name}: {l.units} × {formatMoney(l.netUnitPrice, state.controlCurrency)} → contrib.{" "}
                        {formatMoney(l.contribution, state.controlCurrency)}
                      </p>
                    );
                  })}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
