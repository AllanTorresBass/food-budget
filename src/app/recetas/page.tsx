"use client";

import { Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useMemo, useState } from "react";
import { IngredientPicker } from "@/components/recetas/ingredient-picker";
import {
  blankProcessStep,
  ProcessStepsEditor,
  type DraftProcessStep,
} from "@/components/recetas/process-steps-editor";
import { ProcessStepsView } from "@/components/recetas/process-steps-view";
import { TutorialEntry } from "@/components/tutoriales/tutorial-entry";
import { useToast } from "@/components/toast";
import {
  Badge,
  Banner,
  Button,
  Computed,
  ConfirmButton,
  Empty,
  Field,
  Input,
  PageHeader,
  Panel,
  PanelTitle,
  Skeleton,
} from "@/components/ui";
import { useRecetas } from "@/hooks/use-recetas";
import { formatMoney } from "@/lib/format";
import { recipeDrift } from "@/lib/insights";
import { effectiveIngredientCost } from "@/lib/local-costing";
import type { RecipeFixed } from "@/types";

type DraftLine = { ingredientId: string; qtyUsed: string };

const blankLine = (): DraftLine => ({ ingredientId: "", qtyUsed: "" });
const UNIT_LABEL = { g: "g", ml: "ml", unit: "u" } as const;

export default function RecetasPage() {
  const { state, hydrated, saveRecipe, deleteRecipe, recostRecipe, previewLineCost, previewPortion: previewPortionCost } = useRecetas();
  const { toast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [portions, setPortions] = useState("6");
  const [lines, setLines] = useState<DraftLine[]>([blankLine()]);
  const [processNotes, setProcessNotes] = useState("");
  const [processSteps, setProcessSteps] = useState<DraftProcessStep[]>([blankProcessStep()]);
  const [submitted, setSubmitted] = useState(false);

  const ingredientById = useMemo(
    () => new Map(state.ingredients.map((i) => [i.id, i])),
    [state.ingredients],
  );

  const previewTotal = lines.reduce((sum, line) => {
    const ing = ingredientById.get(line.ingredientId);
    const qty = Number(line.qtyUsed);
    if (!ing || !(qty > 0)) return sum;
    return sum + previewLineCost(effectiveIngredientCost(ing), qty);
  }, 0);
  const portionCount = Number(portions);
  const previewPortion = portionCount > 0 ? previewPortionCost(previewTotal, portionCount) : 0;

  const filledLines = lines.filter((l) => l.ingredientId || l.qtyUsed);
  const completeLines = filledLines.filter((l) => l.ingredientId && Number(l.qtyUsed) > 0);
  const completeIds = completeLines.map((l) => l.ingredientId);

  const filledSteps = processSteps.filter((s) => s.title.trim() || s.detail.trim());
  const completeSteps = filledSteps.filter((s) => s.title.trim() && s.detail.trim());

  const problems: { name?: string; portions?: string; lines?: string; process?: string } = {};
  if (!name.trim()) problems.name = "Escribe un nombre.";
  if (!(portionCount > 0)) problems.portions = "Debe ser mayor que 0.";
  if (completeLines.length === 0) problems.lines = "Agrega al menos un insumo con cantidad.";
  else if (completeLines.length !== filledLines.length) problems.lines = "Completa o quita las líneas vacías.";
  else if (new Set(completeIds).size !== completeIds.length) problems.lines = "Un insumo aparece más de una vez.";
  if (filledSteps.length !== completeSteps.length) {
    problems.process = "Completa título y detalle de cada paso, o quita los vacíos.";
  }

  // Los errores solo se muestran tras el primer intento de guardar, y luego se actualizan en vivo.
  const errors = submitted ? problems : {};

  function resetForm() {
    setEditingId(null);
    setName("");
    setPortions("6");
    setLines([blankLine()]);
    setProcessNotes("");
    setProcessSteps([blankProcessStep()]);
    setSubmitted(false);
  }

  function startEdit(recipe: RecipeFixed) {
    setEditingId(recipe.id);
    setName(recipe.name);
    setPortions(String(recipe.portions));
    setLines(recipe.lines.map((l) => ({ ingredientId: l.ingredientId, qtyUsed: String(l.qtyUsed) })));
    setProcessNotes(recipe.notes ?? "");
    setProcessSteps(
      recipe.processSteps && recipe.processSteps.length > 0
        ? recipe.processSteps.map((s) => ({ key: s.id, title: s.title, detail: s.detail }))
        : [blankProcessStep()],
    );
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateLine(index: number, patch: Partial<DraftLine>) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(problems).length > 0) return;

    try {
      saveRecipe({
        id: editingId ?? undefined,
        name: name.trim(),
        portions: portionCount,
        lines: completeLines.map((l) => ({ ingredientId: l.ingredientId, qtyUsed: Number(l.qtyUsed) })),
        notes: processNotes.trim() || undefined,
        processSteps:
          completeSteps.length > 0
            ? completeSteps.map((s) => ({ title: s.title.trim(), detail: s.detail.trim() }))
            : undefined,
      });
      toast(editingId ? "Receta actualizada" : "Receta guardada");
      resetForm();
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo guardar", "error");
    }
  }

  function onRecost(recipe: RecipeFixed) {
    try {
      recostRecipe(recipe.id);
      toast(`Costos de ${recipe.name} actualizados`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo actualizar", "error");
    }
  }

  function onDelete(recipe: RecipeFixed) {
    try {
      deleteRecipe(recipe.id);
      if (editingId === recipe.id) resetForm();
      toast(`${recipe.name} eliminada`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo eliminar", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Paso 3"
        title="Recetas y fichas técnicas"
        subtitle="Elige insumos del catálogo y escribe la cantidad realmente usada, no la comprada. El costo por porción se calcula solo."
        actions={<TutorialEntry moduleHref="/recetas" />}
      />
      <Banner>
        Errores frecuentes: escribir 0,3 en vez de 300 g, mezclar unidades, olvidar las porciones.
      </Banner>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <Panel className="h-fit lg:sticky lg:top-6">
            <PanelTitle aside={editingId ? <Badge tone="warning">Editando</Badge> : undefined}>
              {editingId ? "Editar receta" : "Nueva receta"}
            </PanelTitle>
            {hydrated && state.ingredients.length === 0 ? (
              <Banner className="mb-4">
                Aún no hay insumos. En cada línea usa{" "}
                <strong className="font-medium">Nuevo insumo</strong>, o regístralos en{" "}
                <Link href="/insumos" className="font-medium text-primary hover:underline">
                  Insumos
                </Link>
                .
              </Banner>
            ) : null}
            <form className="grid gap-4" onSubmit={onSubmit} noValidate>
              <Field label="Nombre de la receta" error={errors.name}>
                <Input
                  className="input-manual"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  autoComplete="off"
                />
              </Field>
              <Field label="Porciones o unidades reales" error={errors.portions}>
                <Input
                  className="input-manual num"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={portions}
                  onChange={(e) => setPortions(e.target.value)}
                  aria-invalid={Boolean(errors.portions)}
                />
              </Field>

              <fieldset className="grid gap-2">
                <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Ingredientes
                </legend>
                {lines.map((line, idx) => {
                  const ing = ingredientById.get(line.ingredientId);
                  const qty = Number(line.qtyUsed);
                  const usedElsewhere = lines
                    .map((l, i) => (i !== idx && l.ingredientId ? l.ingredientId : null))
                    .filter((id): id is string => Boolean(id));
                  return (
                    <div key={idx} className="grid grid-cols-[minmax(0,1fr)_6rem_auto] items-center gap-2">
                      <IngredientPicker
                        aria-label={`Insumo de la línea ${idx + 1}`}
                        className="input-manual"
                        value={line.ingredientId}
                        onChange={(ingredientId) => updateLine(idx, { ingredientId })}
                        ingredients={state.ingredients}
                        currency={state.controlCurrency}
                        excludeIds={usedElsewhere}
                      />
                      <Input
                        aria-label={`Cantidad de la línea ${idx + 1}`}
                        className="input-manual num"
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        placeholder={ing ? UNIT_LABEL[ing.baseUnit] : "Cant."}
                        value={line.qtyUsed}
                        onChange={(e) => updateLine(idx, { qtyUsed: e.target.value })}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Quitar línea ${idx + 1}`}
                        disabled={lines.length === 1}
                        onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <X className="size-4" aria-hidden />
                      </Button>
                      {ing && qty > 0 ? (
                        <p className="num col-span-3 -mt-1 text-xs text-muted-foreground">
                          = {formatMoney(previewLineCost(effectiveIngredientCost(ing), qty), state.controlCurrency)}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
                {errors.lines ? (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.lines}
                  </p>
                ) : null}
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-fit"
                  onClick={() => setLines((prev) => [...prev, blankLine()])}
                >
                  <Plus className="size-4" aria-hidden />
                  Agregar línea
                </Button>
              </fieldset>

              <ProcessStepsEditor
                notes={processNotes}
                onNotesChange={setProcessNotes}
                steps={processSteps}
                onChange={setProcessSteps}
                error={errors.process}
              />

              <div className="grid grid-cols-2 gap-2">
                <Computed label="Costo total" value={formatMoney(previewTotal, state.controlCurrency)} />
                <Computed label="Costo / porción" value={formatMoney(previewPortion, state.controlCurrency)} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingId ? "Guardar cambios" : "Guardar receta"}
                </Button>
                {editingId ? (
                  <Button variant="secondary" onClick={resetForm}>
                    Cancelar
                  </Button>
                ) : null}
              </div>
            </form>
          </Panel>

          <Panel>
            <PanelTitle aside={<span className="text-sm text-muted-foreground">{state.recipes.length} en total</span>}>
              Fichas guardadas
            </PanelTitle>
            {!hydrated ? (
              <div className="flex flex-col gap-3">
                {[0, 1].map((i) => (
                  <Skeleton key={i} className="h-32" />
                ))}
              </div>
            ) : state.recipes.length === 0 ? (
              <Empty>Aún no hay recetas. Crea la primera con el formulario.</Empty>
            ) : (
              <ul className="flex flex-col gap-3">
                {state.recipes.map((recipe) => {
                  const drift = recipeDrift(recipe, state.ingredients);
                  const hasPrice = state.prices.some((p) => p.recipeId === recipe.id);
                  return (
                    <li key={recipe.id} className="rounded-lg border border-border p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground">{recipe.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Versión {recipe.version} · {recipe.portions} porciones · {recipe.lines.length} líneas
                          </p>
                        </div>
                        <p className="num text-lg font-semibold text-primary">
                          {formatMoney(recipe.portionCost, state.controlCurrency)}
                          <span className="text-xs font-normal text-muted-foreground"> / porción</span>
                        </p>
                      </div>

                      {drift.orphanLines > 0 ? (
                        <p role="alert" className="mt-3 rounded-lg bg-destructive-soft px-3 py-2 text-sm text-foreground">
                          {drift.orphanLines} línea(s) usan un insumo eliminado. Edita la receta para reemplazarlos.
                        </p>
                      ) : drift.staleLines > 0 ? (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning-foreground">
                          <span className="num">
                            Costo actual {formatMoney(drift.currentPortionCost, state.controlCurrency)} por porción; esta ficha guarda {formatMoney(drift.storedPortionCost, state.controlCurrency)}.
                          </span>
                          <Button size="sm" onClick={() => onRecost(recipe)}>
                            <RefreshCw className="size-4" aria-hidden />
                            Actualizar costos
                          </Button>
                        </div>
                      ) : null}

                      <ul className="mt-3 flex flex-col gap-1 text-sm text-muted-foreground">
                        {recipe.lines.map((l) => {
                          const ing = ingredientById.get(l.ingredientId);
                          return (
                            <li key={l.id} className="flex justify-between gap-3">
                              <span className="min-w-0 truncate">
                                {ing?.name ?? "Insumo eliminado"} · <span className="num">{l.qtyUsed} {ing ? UNIT_LABEL[ing.baseUnit] : ""}</span>
                              </span>
                              <span className="num shrink-0">{formatMoney(l.lineCost, state.controlCurrency)}</span>
                            </li>
                          );
                        })}
                      </ul>

                      <ProcessStepsView notes={recipe.notes} steps={recipe.processSteps} />

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                        <Button variant="secondary" size="sm" onClick={() => startEdit(recipe)}>
                          <Pencil className="size-4" aria-hidden />
                          Editar
                        </Button>
                        <Link
                          href={`/precio?receta=${recipe.id}`}
                          className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
                        >
                          {hasPrice ? "Ver precio" : "Definir precio"}
                        </Link>
                        <span className="ml-auto">
                          <ConfirmButton
                            label="Eliminar"
                            ariaLabel={`Eliminar ${recipe.name}${hasPrice ? " y sus precios" : ""}`}
                            icon={<Trash2 className="size-4" aria-hidden />}
                            onConfirm={() => onDelete(recipe)}
                          />
                        </span>
                      </div>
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
