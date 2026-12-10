"use client";

import { Plus, Trash2, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/toast";
import {
  Badge,
  Button,
  Computed,
  Field,
  Input,
  Legend,
  Panel,
  PanelTitle,
  Segmented,
  Select,
} from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney, formatRelativeDays } from "@/lib/format";
import {
  type DraftLine,
  type LineImpact,
  hasIssues,
  lineImpact,
  recentRates,
  toStoredRate,
  validateDraft,
} from "@/lib/purchases";
import type { BaseUnit } from "@/lib/formulas";
import type { Currency } from "@/types";

const UNIT_SUFFIX: Record<BaseUnit, string> = { g: "g", ml: "ml", unit: "u" };
const BIG_CHANGE_PCT = 25;

let lineSeq = 0;
function newLine(): DraftLine {
  lineSeq += 1;
  return { key: `line-${lineSeq}`, ingredientId: "", qty: "", total: "" };
}

export function PurchaseForm() {
  const { state, addPurchase } = useCosting();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const control = state.controlCurrency;
  const other: Currency = control === "USD" ? "VES" : "USD";

  const [supplier, setSupplier] = useState("");
  const [mode, setMode] = useState<"same" | "other">("same");
  const [rate, setRate] = useState("");
  const [rateSource, setRateSource] = useState("");
  const [lines, setLines] = useState<DraftLine[]>(() => [newLine()]);
  const [attempted, setAttempted] = useState(false);

  const invoice: Currency = mode === "same" ? control : other;
  const crossCurrency = mode === "other";
  const storedRate = crossCurrency ? toStoredRate(invoice, control, Number(rate) || 0) : 1;

  const suppliers = useMemo(
    () => [...new Set(state.purchases.map((p) => p.supplier).filter((s): s is string => Boolean(s)))],
    [state.purchases],
  );
  const suggestions = useMemo(
    () => (crossCurrency ? recentRates(state.purchases, control) : []),
    [crossCurrency, state.purchases, control],
  );

  const issues = useMemo(
    () => validateDraft({ invoice, control, rate, lines }),
    [invoice, control, rate, lines],
  );
  const impacts = useMemo(
    () => lines.map((l) => lineImpact(state, l, storedRate)),
    [lines, state, storedRate],
  );

  const totalOriginal = lines.reduce((s, l) => s + (Number(l.total) > 0 ? Number(l.total) : 0), 0);
  const totalControl = impacts.reduce((s, i) => s + (i?.controlTotal ?? 0), 0);

  function patchLine(key: string, patch: Partial<DraftLine>) {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  function removeLine(key: string) {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.key !== key) : prev));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
    if (hasIssues(issues)) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    try {
      addPurchase({
        supplier: supplier.trim() || undefined,
        invoiceCurrency: invoice,
        exchangeRate: storedRate,
        rateSource: crossCurrency ? rateSource.trim() || undefined : undefined,
        lines: lines.map((l) => ({
          ingredientId: l.ingredientId,
          qty: Number(l.qty),
          unitPriceOriginal: Number(l.total) / Number(l.qty),
        })),
      });
      const recipes = new Set(
        state.recipes
          .filter((r) => r.lines.some((rl) => lines.some((l) => l.ingredientId === rl.ingredientId)))
          .map((r) => r.id),
      ).size;
      toast(
        recipes > 0
          ? `Compra registrada. ${recipes} receta${recipes === 1 ? "" : "s"} con costos por revisar.`
          : "Compra registrada",
      );
      setSupplier("");
      setLines([newLine()]);
      setAttempted(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo registrar la compra", "error");
    }
  }

  const showRateError = attempted && issues.rate;

  return (
    <Panel className="h-fit xl:sticky xl:top-6">
      <PanelTitle>Nueva compra</PanelTitle>
      <form ref={formRef} className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Factura
          </legend>
          <Field label="Proveedor (opcional)">
            <Input
              className="input-manual"
              list="proveedores"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              placeholder="Distribuidora, mercado, tienda"
              autoComplete="off"
            />
            <datalist id="proveedores">
              {suppliers.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </Field>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Moneda de la factura
            </p>
            <Segmented
              label="Moneda de la factura"
              value={mode}
              onChange={setMode}
              options={[
                { value: "same", label: control },
                { value: "other", label: other },
              ]}
              className="w-full"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              {crossCurrency
                ? `Se convierte a ${control} con la tasa que indiques; la factura original se conserva.`
                : `Igual que tu moneda de control, sin conversión.`}
            </p>
          </div>

          {crossCurrency ? (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3">
              <Field label="Tasa (Bs. por 1 USD)" error={showRateError ? issues.rate : null}>
                <Input
                  className="input-manual num"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  aria-invalid={Boolean(showRateError)}
                  placeholder="0,00"
                />
              </Field>
              {suggestions.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5" aria-label="Tasas recientes">
                  <span className="text-xs text-muted-foreground">Recientes:</span>
                  {suggestions.map((s) => (
                    <button
                      key={`${s.bsPerUsd}-${s.source ?? ""}`}
                      type="button"
                      onClick={() => {
                        setRate(String(s.bsPerUsd));
                        if (s.source) setRateSource(s.source);
                      }}
                      className="num rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
                    >
                      {s.bsPerUsd}
                      {s.source ? ` · ${s.source}` : ""}
                      <span className="font-sans text-muted-foreground"> · {formatRelativeDays(s.at)}</span>
                    </button>
                  ))}
                </div>
              ) : null}
              <Field label="Fuente de la tasa" hint="Banco, plataforma o efectivo. Te ayuda a justificar el costo después.">
                <Input
                  className="input-manual"
                  value={rateSource}
                  onChange={(e) => setRateSource(e.target.value)}
                  placeholder="BCV, Binance, efectivo"
                />
              </Field>
            </div>
          ) : null}
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Insumos comprados
          </legend>
          {issues.general && attempted ? (
            <p role="alert" className="text-xs text-destructive">
              {issues.general}
            </p>
          ) : null}

          {lines.map((line, index) => {
            const ing = state.ingredients.find((i) => i.id === line.ingredientId);
            const lineIssues = attempted ? issues.lines[line.key] : undefined;
            const taken = new Set(lines.filter((l) => l.key !== line.key).map((l) => l.ingredientId));
            return (
              <div key={line.key} className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3">
                <div className="flex items-end gap-2">
                  <Field
                    label={`Insumo ${lines.length > 1 ? index + 1 : ""}`.trim()}
                    error={lineIssues?.ingredientId}
                    className="min-w-0 flex-1"
                  >
                    <Select
                      className="input-manual"
                      value={line.ingredientId}
                      onChange={(e) => patchLine(line.key, { ingredientId: e.target.value })}
                      aria-invalid={Boolean(lineIssues?.ingredientId)}
                    >
                      <option value="">Seleccionar…</option>
                      {state.ingredients.map((i) => (
                        <option key={i.id} value={i.id} disabled={taken.has(i.id)}>
                          {i.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {lines.length > 1 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mb-0.5 h-10 w-10 px-0 text-muted-foreground hover:text-destructive"
                      aria-label={`Quitar línea ${index + 1}`}
                      onClick={() => removeLine(line.key)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label={ing ? `Cantidad (${UNIT_SUFFIX[ing.baseUnit]})` : "Cantidad"} error={lineIssues?.qty}>
                    <Input
                      className="input-manual num"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={line.qty}
                      onChange={(e) => patchLine(line.key, { qty: e.target.value })}
                      aria-invalid={Boolean(lineIssues?.qty)}
                      placeholder="0"
                    />
                  </Field>
                  <Field label={`Total pagado (${invoice})`} error={lineIssues?.total}>
                    <Input
                      className="input-manual num"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={line.total}
                      onChange={(e) => patchLine(line.key, { total: e.target.value })}
                      aria-invalid={Boolean(lineIssues?.total)}
                      placeholder="0,00"
                    />
                  </Field>
                </div>

                <div aria-live="polite">
                  <ImpactNote impact={impacts[index]} control={control} />
                </div>
              </div>
            );
          })}

          <Button variant="secondary" size="sm" className="self-start" onClick={() => setLines((p) => [...p, newLine()])}>
            <Plus className="size-4" aria-hidden />
            Agregar otro insumo
          </Button>
        </fieldset>

        <div className="flex flex-col gap-3">
          <div className={crossCurrency ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
            {crossCurrency ? (
              <Computed label={`Total factura`} value={formatMoney(totalOriginal, invoice, 2)} />
            ) : null}
            <Computed label={`Total en ${control}`} value={formatMoney(totalControl, control, 2)} />
          </div>
          <Button type="submit" className="w-full">
            Registrar compra
          </Button>
          <Legend />
        </div>
      </form>
    </Panel>
  );
}

function ImpactNote({ impact, control }: { impact: LineImpact | null; control: Currency }) {
  if (!impact) {
    return (
      <p className="text-xs text-muted-foreground">
        Al completar cantidad y total verás cómo cambia el costo unitario.
      </p>
    );
  }
  const unit = UNIT_SUFFIX[impact.ingredient.baseUnit];
  const delta = impact.deltaPct;
  const big = delta != null && Math.abs(delta) >= BIG_CHANGE_PCT;
  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
        <span>Costo por {unit}:</span>
        <span className="num text-foreground">
          {formatMoney(impact.previousUnitCost, control)} → {formatMoney(impact.newUnitCost, control)}
        </span>
        {delta != null && Math.abs(delta) >= 0.05 ? (
          <Badge tone={big ? "warning" : "neutral"}>
            {delta > 0 ? <TrendingUp className="size-3" aria-hidden /> : <TrendingDown className="size-3" aria-hidden />}
            {delta > 0 ? "+" : ""}
            {delta.toFixed(1)}%
          </Badge>
        ) : null}
      </p>
      {big ? (
        <p className="flex items-start gap-1.5 text-warning-foreground">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Cambio grande. Revisa la cantidad y el total antes de guardar.
        </p>
      ) : null}
      {impact.recipesAffected > 0 ? (
        <p className="text-muted-foreground">
          Afecta {impact.recipesAffected} receta{impact.recipesAffected === 1 ? "" : "s"}; quedarán marcadas para recalcular.
        </p>
      ) : null}
      {impact.usesYieldCost ? (
        <p className="text-warning-foreground">
          Este insumo usa costo con merma, que no cambia con la compra.{" "}
          <Link href="/rendimiento" className="font-medium underline underline-offset-2">
            Mide la merma de nuevo
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
