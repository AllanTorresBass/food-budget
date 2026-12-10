"use client";

import { Plus, Trash2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/toast";
import { Badge, Button, Computed, Field, Input, Legend, Panel, PanelTitle, Select } from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney, formatPct } from "@/lib/format";
import {
  CHANNEL_LABELS,
  CHANNEL_ORDER,
  type SaleDraftLine,
  hasSaleIssues,
  previewLine,
  suggestedPrice,
  validateSale,
  variableUnitCostForSale,
} from "@/lib/sales";
import type { SalesChannel } from "@/types";

let lineSeq = 0;
function newLine(): SaleDraftLine {
  lineSeq += 1;
  return { key: `sale-line-${lineSeq}`, recipeId: "", units: "1", price: "" };
}

export function SaleForm() {
  const { state, addSale } = useCosting();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const control = state.controlCurrency;

  const [channel, setChannel] = useState<SalesChannel>("mostrador");
  const [lines, setLines] = useState<SaleDraftLine[]>(() => [newLine()]);
  const [attempted, setAttempted] = useState(false);

  const issues = useMemo(() => validateSale(lines), [lines]);
  const previews = lines.map((l) => {
    const recipe = state.recipes.find((r) => r.id === l.recipeId);
    if (!recipe) return null;
    const variable = variableUnitCostForSale(
      state.prices,
      l.recipeId,
      channel,
      recipe.portionCost,
    );
    return previewLine(Number(l.units), Number(l.price), variable);
  });

  const revenue = previews.reduce((s, p) => s + (p?.revenue ?? 0), 0);
  const contribution = previews.reduce((s, p) => s + (p?.contribution ?? 0), 0);

  function patchLine(key: string, patch: Partial<SaleDraftLine>) {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  function selectRecipe(key: string, recipeId: string, currentPrice: string) {
    const patch: Partial<SaleDraftLine> = { recipeId };
    if (currentPrice.trim() === "") {
      const suggested = suggestedPrice(state.prices, recipeId, channel);
      if (suggested != null) patch.price = String(Number(suggested.toFixed(2)));
    }
    patchLine(key, patch);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
    if (hasSaleIssues(issues)) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    try {
      addSale({
        channel,
        lines: lines.map((l) => ({ recipeId: l.recipeId, units: Number(l.units), netUnitPrice: Number(l.price) })),
      });
      toast(
        contribution < 0
          ? `Venta registrada con contribución negativa (${formatMoney(contribution, control, 2)})`
          : `Venta registrada: contribución ${formatMoney(contribution, control, 2)}`,
        contribution < 0 ? "error" : "success",
      );
      setLines([newLine()]);
      setAttempted(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo registrar la venta", "error");
    }
  }

  return (
    <Panel className="h-fit xl:sticky xl:top-6">
      <PanelTitle>Nueva venta</PanelTitle>
      <form ref={formRef} className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <Field label="Canal de venta" hint="Los precios sugeridos cambian según el canal que definiste en Precio.">
          <Select className="input-manual" value={channel} onChange={(e) => setChannel(e.target.value as SalesChannel)}>
            {CHANNEL_ORDER.map((c) => (
              <option key={c} value={c}>
                {CHANNEL_LABELS[c]}
              </option>
            ))}
          </Select>
        </Field>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Productos vendidos
          </legend>
          {issues.general && attempted ? (
            <p role="alert" className="text-xs text-destructive">
              {issues.general}
            </p>
          ) : null}

          {lines.map((line, index) => {
            const recipe = state.recipes.find((r) => r.id === line.recipeId);
            const lineIssues = attempted ? issues.lines[line.key] : undefined;
            const preview = previews[index];
            const suggested = recipe ? suggestedPrice(state.prices, recipe.id, channel) : undefined;
            const suggestedText = suggested != null ? String(Number(suggested.toFixed(2))) : "";
            return (
              <div key={line.key} className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3">
                <div className="flex items-end gap-2">
                  <Field
                    label={`Producto ${lines.length > 1 ? index + 1 : ""}`.trim()}
                    error={lineIssues?.recipeId}
                    className="min-w-0 flex-1"
                  >
                    <Select
                      className="input-manual"
                      value={line.recipeId}
                      onChange={(e) => selectRecipe(line.key, e.target.value, line.price)}
                      aria-invalid={Boolean(lineIssues?.recipeId)}
                    >
                      <option value="">Seleccionar…</option>
                      {state.recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {lines.length > 1 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mb-0.5 h-10 w-10 px-0 text-muted-foreground hover:text-destructive"
                      aria-label={`Quitar producto ${index + 1}`}
                      onClick={() => setLines((p) => p.filter((l) => l.key !== line.key))}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Unidades" error={lineIssues?.units}>
                    <Input
                      className="input-manual num"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={line.units}
                      onChange={(e) => patchLine(line.key, { units: e.target.value })}
                      aria-invalid={Boolean(lineIssues?.units)}
                    />
                  </Field>
                  <Field label={`Precio neto unitario (${control})`} error={lineIssues?.price}>
                    <Input
                      className="input-manual num"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={line.price}
                      onChange={(e) => patchLine(line.key, { price: e.target.value })}
                      aria-invalid={Boolean(lineIssues?.price)}
                      placeholder="0,00"
                    />
                  </Field>
                </div>

                <div aria-live="polite" className="flex flex-col gap-1.5 text-xs">
                  {recipe && suggested != null && suggestedText !== line.price ? (
                    <p className="text-muted-foreground">
                      Precio sugerido en Precio:{" "}
                      <button
                        type="button"
                        className="num font-medium text-primary underline underline-offset-2"
                        onClick={() => patchLine(line.key, { price: suggestedText })}
                      >
                        {formatMoney(suggested, control, 2)}
                      </button>
                    </p>
                  ) : null}
                  {recipe && suggested == null ? (
                    <p className="text-muted-foreground">
                      Esta receta no tiene precio definido.{" "}
                      <Link href="/precio" className="font-medium text-foreground underline underline-offset-2">
                        Definir precio
                      </Link>
                    </p>
                  ) : null}
                  {recipe && preview ? (
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
                      <span>
                        Costo variable{" "}
                        <span className="num text-foreground">{formatMoney(recipe.portionCost, control)}</span> ·
                        Contribución{" "}
                        <span className={`num ${preview.contribution < 0 ? "text-destructive" : "text-foreground"}`}>
                          {formatMoney(preview.contribution, control, 2)}
                        </span>
                      </span>
                      {preview.marginPct != null ? (
                        <Badge tone={preview.marginPct < 0 ? "danger" : "neutral"}>{formatPct(preview.marginPct, 0)}</Badge>
                      ) : null}
                    </p>
                  ) : (
                    <p className="text-muted-foreground">Elige producto, unidades y precio para ver la contribución.</p>
                  )}
                  {preview && preview.unitContribution < 0 ? (
                    <p className="flex items-start gap-1.5 text-destructive">
                      <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      Vendes por debajo del costo variable: cada unidad te cuesta{" "}
                      {formatMoney(Math.abs(preview.unitContribution), control, 2)}.
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}

          <Button variant="secondary" size="sm" className="self-start" onClick={() => setLines((p) => [...p, newLine()])}>
            <Plus className="size-4" aria-hidden />
            Agregar otro producto
          </Button>
        </fieldset>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Computed label="Venta neta" value={formatMoney(revenue, control, 2)} />
            <Computed label="Contribución" value={formatMoney(contribution, control, 2)} />
          </div>
          <Button type="submit" className="w-full">
            Registrar venta
          </Button>
          <Legend />
        </div>
      </form>
    </Panel>
  );
}
