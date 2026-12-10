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
import { effectiveIngredientCost } from "@/lib/local-costing";
import { recipeLineCost, roundMoney } from "@/lib/formulas";

type DraftLine = { ingredientId: string; qtyUsed: string };

export default function RecetasPage() {
  const { state, saveRecipe, deleteRecipe } = useCosting();
  const [name, setName] = useState("");
  const [portions, setPortions] = useState("6");
  const [lines, setLines] = useState<DraftLine[]>([{ ingredientId: "", qtyUsed: "" }]);
  const [error, setError] = useState<string | null>(null);

  const previewTotal = lines.reduce((sum, line) => {
    const ing = state.ingredients.find((i) => i.id === line.ingredientId);
    if (!ing || !line.qtyUsed) return sum;
    return sum + recipeLineCost(effectiveIngredientCost(ing), Number(line.qtyUsed));
  }, 0);
  const previewPortion =
    Number(portions) > 0 ? roundMoney(previewTotal / Number(portions)) : 0;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const clean = lines.filter((l) => l.ingredientId && l.qtyUsed);
      if (!clean.length) throw new Error("Agrega al menos un ingrediente del catálogo");
      saveRecipe({
        name: name.trim(),
        portions: Number(portions),
        lines: clean.map((l) => ({ ingredientId: l.ingredientId, qtyUsed: Number(l.qtyUsed) })),
      });
      setName("");
      setLines([{ ingredientId: "", qtyUsed: "" }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  return (
    <div>
      <PageHeader
        title="Mi receta / ficha técnica"
        subtitle="Selecciona insumos del catálogo (nunca escribas el nombre a mano). Usa la cantidad realmente empleada, no la comprada."
      />
      <Banner>
        Errores frecuentes: 0,3 en vez de 300 g · unidades mezcladas · olvidar porciones · editar celdas verdes.
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Nueva ficha</h2>
          <form className="grid gap-3" onSubmit={onSubmit}>
            <Field label="Nombre de la receta">
              <Input className="input-manual" required value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Porciones / unidades reales">
              <Input className="input-manual" required type="number" min="0.0001" step="any" value={portions} onChange={(e) => setPortions(e.target.value)} />
            </Field>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Ingredientes</p>
              {lines.map((line, idx) => (
                <div key={idx} className="grid grid-cols-[1.4fr_0.8fr_auto] gap-2">
                  <Select
                    className="input-manual"
                    value={line.ingredientId}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = { ...next[idx], ingredientId: e.target.value };
                      setLines(next);
                    }}
                  >
                    <option value="">Insumo…</option>
                    {state.ingredients.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} ({i.baseUnit})
                      </option>
                    ))}
                  </Select>
                  <Input
                    className="input-manual"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Cantidad"
                    value={line.qtyUsed}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = { ...next[idx], qtyUsed: e.target.value };
                      setLines(next);
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setLines(lines.filter((_, i) => i !== idx))}
                  >
                    ×
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                onClick={() => setLines([...lines, { ingredientId: "", qtyUsed: "" }])}
              >
                + Línea
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Computed label="Costo total" value={formatMoney(previewTotal, state.controlCurrency)} />
              <Computed label="Costo / porción" value={formatMoney(previewPortion, state.controlCurrency)} />
            </div>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <Button type="submit">Guardar receta</Button>
          </form>
        </Panel>

        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Fichas guardadas</h2>
          {state.recipes.length === 0 ? (
            <Empty>Sin recetas. Carga el ejemplo o crea la primera.</Empty>
          ) : (
            <ul className="space-y-3">
              {state.recipes.map((r) => (
                <li key={r.id} className="rounded-xl border border-[var(--line)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{r.name}</p>
                      <p className="text-xs text-[var(--muted)]">
                        v{r.version} · {r.portions} porciones · {r.lines.length} líneas
                      </p>
                      <p className="mt-2 text-lg font-semibold text-[var(--accent)]">
                        {formatMoney(r.portionCost, state.controlCurrency)} / porción
                      </p>
                    </div>
                    <Button type="button" variant="ghost" onClick={() => deleteRecipe(r.id)}>
                      Borrar
                    </Button>
                  </div>
                  <ul className="mt-3 space-y-1 text-xs text-[var(--muted)]">
                    {r.lines.map((l) => {
                      const ing = state.ingredients.find((i) => i.id === l.ingredientId);
                      return (
                        <li key={l.id}>
                          {ing?.name}: {l.qtyUsed} {ing?.baseUnit} → {formatMoney(l.lineCost, state.controlCurrency)}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
