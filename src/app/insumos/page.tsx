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
} from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";
import type { BaseUnit } from "@/lib/formulas";
import type { Currency } from "@/lib/local-costing";
import { unitCost, roundMoney } from "@/lib/formulas";

export default function InsumosPage() {
  const { state, upsertIngredient, deleteIngredient } = useCosting();
  const [name, setName] = useState("");
  const [baseUnit, setBaseUnit] = useState<BaseUnit>("g");
  const [packQty, setPackQty] = useState("1000");
  const [packPrice, setPackPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const preview =
    packQty && packPrice
      ? (() => {
          try {
            return roundMoney(unitCost(Number(packPrice), Number(packQty)));
          } catch {
            return null;
          }
        })()
      : null;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      upsertIngredient({
        name: name.trim(),
        baseUnit,
        packQty: Number(packQty),
        packPrice: Number(packPrice),
        currency: state.controlCurrency as Currency,
        notes: notes || undefined,
        useYieldAdjustedCost: false,
      });
      setName("");
      setPackPrice("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    }
  }

  return (
    <div>
      <PageHeader
        title="Mis insumos"
        subtitle="¿Cuánto cuesta un gramo, mililitro o unidad de lo que compras? Escribe el empaque completo; el sistema calcula el costo unitario."
      />
      <Banner>
        Conversiones: 1 kg = 1.000 g · 1 L = 1.000 ml. Si pagaste $2 por 1.000 g y ves $2/g, revisaste mal la cantidad.
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Registrar insumo</h2>
          <form className="grid gap-3" onSubmit={onSubmit}>
            <Field label="Nombre">
              <Input className="input-manual" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Harina de trigo" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Unidad base">
                <Select className="input-manual" value={baseUnit} onChange={(e) => setBaseUnit(e.target.value as BaseUnit)}>
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                  <option value="unit">unidad</option>
                </Select>
              </Field>
              <Field label="Cantidad del empaque">
                <Input className="input-manual" required type="number" min="0" step="any" value={packQty} onChange={(e) => setPackQty(e.target.value)} />
              </Field>
            </div>
            <Field label={`Precio pagado (${state.controlCurrency})`}>
              <Input className="input-manual" required type="number" min="0" step="any" value={packPrice} onChange={(e) => setPackPrice(e.target.value)} />
            </Field>
            <Field label="Nota">
              <Input className="input-manual" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Bolsa de 1 kg" />
            </Field>
            {preview != null ? (
              <Computed label="Costo unitario (automático)" value={`${formatMoney(preview, state.controlCurrency)} / ${baseUnit}`} />
            ) : null}
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <Button type="submit">Guardar insumo</Button>
          </form>
        </Panel>

        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Catálogo</h2>
          {state.ingredients.length === 0 ? (
            <Empty>Aún no hay insumos. Empieza por lo que más usas.</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--line)] text-xs uppercase tracking-wide text-[var(--muted)]">
                    <th className="py-2 pr-2">Nombre</th>
                    <th className="py-2 pr-2">Empaque</th>
                    <th className="py-2 pr-2">Costo u.</th>
                    <th className="py-2"> </th>
                  </tr>
                </thead>
                <tbody>
                  {state.ingredients.map((ing) => (
                    <tr key={ing.id} className="border-b border-[var(--line)]/70">
                      <td className="py-3 pr-2">
                        <p className="font-medium">{ing.name}</p>
                        {ing.useYieldAdjustedCost ? (
                          <p className="text-xs text-[var(--accent)]">Usa costo con rendimiento</p>
                        ) : null}
                        {ing.notes ? <p className="text-xs text-[var(--muted)]">{ing.notes}</p> : null}
                      </td>
                      <td className="py-3 pr-2 font-mono text-xs">
                        {ing.packQty} {ing.baseUnit} · {formatMoney(ing.packPrice, state.controlCurrency)}
                      </td>
                      <td className="py-3 pr-2">
                        <span className="rounded bg-[var(--computed)] px-2 py-1 font-mono text-xs">
                          {formatMoney(
                            ing.useYieldAdjustedCost && ing.usableUnitCost != null
                              ? ing.usableUnitCost
                              : ing.unitCost,
                            state.controlCurrency,
                          )}
                          /{ing.baseUnit}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Button type="button" variant="ghost" onClick={() => deleteIngredient(ing.id)}>
                          Borrar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
