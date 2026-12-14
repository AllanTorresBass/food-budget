"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import { useToast } from "@/components/toast";
import {
  Banner,
  Button,
  Computed,
  Empty,
  Field,
  Input,
  PageHeader,
  Panel,
  PanelTitle,
  Select,
  Skeleton,
  Stat,
} from "@/components/ui";
import { useRendimiento } from "@/hooks/use-rendimiento";
import { formatMoney, formatPct } from "@/lib/format";
import { processChain, type ProcessStageInput } from "@/lib/processes";
import { effectiveIngredientCost } from "@/lib/local-costing";

type DraftStage = { key: string; label: string; inputQty: string; outputQty: string };

let stageSeq = 0;
function newStage(label: string, input = ""): DraftStage {
  stageSeq += 1;
  return { key: `stage-${stageSeq}`, label, inputQty: input, outputQty: "" };
}

export default function ProcesosPage() {
  const { state, hydrated, addYield } = useRendimiento();
  const { toast } = useToast();
  const control = state.controlCurrency;

  const [ingredientId, setIngredientId] = useState("");
  const [purchaseCost, setPurchaseCost] = useState("");
  const [stages, setStages] = useState<DraftStage[]>(() => [
    newStage("Recepción / limpieza", "1000"),
    newStage("Cocción / transformación"),
  ]);
  const [error, setError] = useState<string | null>(null);

  const ingredient = state.ingredients.find((i) => i.id === ingredientId);

  const preview = useMemo(() => {
    try {
      const parsed: ProcessStageInput[] = [];
      for (let i = 0; i < stages.length; i += 1) {
        const s = stages[i]!;
        const inputQty = Number(s.inputQty);
        const outputQty = Number(s.outputQty);
        if (!(inputQty > 0) || Number.isNaN(outputQty) || s.outputQty.trim() === "") return null;
        if (i > 0) {
          const prevOut = Number(stages[i - 1]!.outputQty);
          parsed.push({ label: s.label || `Etapa ${i + 1}`, inputQty: prevOut, outputQty });
        } else {
          parsed.push({ label: s.label || `Etapa ${i + 1}`, inputQty, outputQty });
        }
      }
      const cost = Number(purchaseCost);
      if (!(cost >= 0) || purchaseCost.trim() === "") return null;
      return processChain(parsed, cost);
    } catch {
      return null;
    }
  }, [stages, purchaseCost]);

  function applyToIngredient() {
    setError(null);
    try {
      if (!ingredientId) throw new Error("Selecciona un insumo");
      if (!preview) throw new Error("Completa todas las cantidades de las etapas");
      const first = stages[0]!;
      const last = stages[stages.length - 1]!;
      addYield({
        ingredientId,
        stage: "otro",
        grossQty: Number(first.inputQty),
        usableQty: Number(last.outputQty),
        purchaseCost: Number(purchaseCost),
        applyToIngredient: true,
        notes: `Proceso multi-etapa: ${stages.map((s) => s.label).join(" → ")}`,
      });
      toast("Costo aprovechable aplicado al insumo (una sola vez)");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo aplicar");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operación"
        title="Procesos / transformación"
        subtitle="Encadena etapas (limpieza → cocción → porcionado). El costo de compra se aplica una sola vez al usable final."
        actions={<TutorialEntry moduleHref="/procesos" />}
      />

      {!hydrated ? (
        <Skeleton className="h-64" />
      ) : state.ingredients.length === 0 ? (
        <Empty action={<TutorialWhyLink moduleHref="/insumos" />}>
          Registra insumos antes de modelar un proceso.
        </Empty>
      ) : (
        <>
          <Banner tone="warn">
            Trampa de doble merma: no registres cada etapa como un rendimiento aparte que vuelva a
            dividir el mismo costo. Aquí el costo final = compra ÷ usable de la última etapa.
          </Banner>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            <Panel>
              <PanelTitle>Etapas del proceso</PanelTitle>
              <div className="mb-4 flex flex-col gap-3">
                <Field label="Insumo de origen">
                  <Select
                    className="input-manual"
                    value={ingredientId}
                    onChange={(e) => {
                      setIngredientId(e.target.value);
                      const ing = state.ingredients.find((i) => i.id === e.target.value);
                      if (ing) {
                        setPurchaseCost(String(roundPack(ing.packPrice)));
                      }
                    }}
                  >
                    <option value="">Selecciona…</option>
                    {state.ingredients.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} ({i.baseUnit})
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field
                  label={`Costo de compra del lote (${control})`}
                  hint={
                    ingredient
                      ? `Catálogo: ${formatMoney(ingredient.packPrice, control, 2)} por empaque · unitario ${formatMoney(effectiveIngredientCost(ingredient), control, 4)}`
                      : undefined
                  }
                >
                  <Input
                    className="input-manual num"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={purchaseCost}
                    onChange={(e) => setPurchaseCost(e.target.value)}
                  />
                </Field>
              </div>

              <ul className="flex flex-col gap-4">
                {stages.map((stage, index) => (
                  <li key={stage.key} className="rounded-lg border border-border p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Etapa {index + 1}
                      </p>
                      {stages.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Eliminar etapa ${index + 1}`}
                          onClick={() => setStages((prev) => prev.filter((s) => s.key !== stage.key))}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </Button>
                      ) : null}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="Nombre">
                        <Input
                          className="input-manual"
                          value={stage.label}
                          onChange={(e) =>
                            setStages((prev) =>
                              prev.map((s) =>
                                s.key === stage.key ? { ...s, label: e.target.value } : s,
                              ),
                            )
                          }
                        />
                      </Field>
                      <Field label={index === 0 ? "Entrada (bruto)" : "Entrada (auto)"}>
                        <Input
                          className={index === 0 ? "input-manual num" : "input-computed num"}
                          type="number"
                          inputMode="decimal"
                          readOnly={index > 0}
                          value={index === 0 ? stage.inputQty : stages[index - 1]?.outputQty ?? ""}
                          onChange={(e) =>
                            setStages((prev) =>
                              prev.map((s) =>
                                s.key === stage.key ? { ...s, inputQty: e.target.value } : s,
                              ),
                            )
                          }
                        />
                      </Field>
                      <Field label="Salida aprovechable">
                        <Input
                          className="input-manual num"
                          type="number"
                          inputMode="decimal"
                          value={stage.outputQty}
                          onChange={(e) => {
                            const value = e.target.value;
                            setStages((prev) => {
                              const next = prev.map((s) =>
                                s.key === stage.key ? { ...s, outputQty: value } : s,
                              );
                              return next.map((s, i) =>
                                i === 0 ? s : { ...s, inputQty: next[i - 1]!.outputQty },
                              );
                            });
                          }}
                        />
                      </Field>
                    </div>
                    {preview?.stages[index] ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Rendimiento etapa:{" "}
                        <span className="num text-foreground">
                          {formatPct(preview.stages[index]!.rendimientoPct, 1)}
                        </span>{" "}
                        · Merma:{" "}
                        <span className="num text-foreground">
                          {formatPct(preview.stages[index]!.mermaPct, 1)}
                        </span>
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setStages((prev) => [
                      ...prev,
                      newStage(`Etapa ${prev.length + 1}`, prev[prev.length - 1]?.outputQty ?? ""),
                    ])
                  }
                >
                  <Plus className="size-4" aria-hidden />
                  Agregar etapa
                </Button>
                <Button type="button" onClick={applyToIngredient} disabled={!preview || !ingredientId}>
                  Aplicar costo usable al insumo
                </Button>
              </div>
              {error ? (
                <p role="alert" className="mt-2 text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </Panel>

            <div className="flex flex-col gap-4">
              <Stat
                label="Rendimiento acumulado"
                value={preview ? formatPct(preview.cumulativeRendimientoPct, 1) : "—"}
              />
              <Stat
                label="Merma acumulada"
                value={preview ? formatPct(preview.cumulativeMermaPct, 1) : "—"}
              />
              <Computed
                label="Costo por unidad aprovechable final"
                value={
                  preview ? formatMoney(preview.finalUsableUnitCost, control, 4) : "—"
                }
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function roundPack(n: number): number {
  return Math.round(n * 100) / 100;
}
