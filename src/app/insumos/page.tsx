"use client";

import { Pencil, Search, Trash2 } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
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
  Select,
  Skeleton,
} from "@/components/ui";
import { useInsumos } from "@/hooks/use-insumos";
import { formatMoney } from "@/lib/format";
import type { BaseUnit } from "@/types";
import { effectiveIngredientCost } from "@/lib/local-costing";
import type { Ingredient } from "@/types";

type FormErrors = Partial<Record<"name" | "packQty" | "packPrice", string>>;

const UNIT_LABEL: Record<BaseUnit, string> = { g: "g", ml: "ml", unit: "unidad" };

export default function InsumosPage() {
  const { state, hydrated, upsertIngredient, deleteIngredient, previewUnitCost } = useInsumos();
  const { toast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [baseUnit, setBaseUnit] = useState<BaseUnit>("g");
  const [packQty, setPackQty] = useState("1000");
  const [packPrice, setPackPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [query, setQuery] = useState("");

  const usage = useMemo(() => {
    const map = new Map<string, number>();
    for (const recipe of state.recipes) {
      for (const line of recipe.lines) {
        map.set(line.ingredientId, (map.get(line.ingredientId) ?? 0) + 1);
      }
    }
    return map;
  }, [state.recipes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? state.ingredients.filter((i) => i.name.toLowerCase().includes(q)) : state.ingredients;
  }, [state.ingredients, query]);

  const preview = useMemo(() => {
    const qty = Number(packQty);
    const price = Number(packPrice);
    if (!packPrice || !(qty > 0) || !(price >= 0)) return null;
    try {
      return previewUnitCost(price, qty);
    } catch {
      return null;
    }
  }, [packQty, packPrice, previewUnitCost]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setBaseUnit("g");
    setPackQty("1000");
    setPackPrice("");
    setNotes("");
    setErrors({});
  }

  function startEdit(ing: Ingredient) {
    setEditingId(ing.id);
    setName(ing.name);
    setBaseUnit(ing.baseUnit);
    setPackQty(String(ing.packQty));
    setPackPrice(String(ing.packPrice));
    setNotes(ing.notes ?? "");
    setErrors({});
    document.getElementById("insumo-nombre")?.focus();
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    const trimmed = name.trim();
    if (!trimmed) next.name = "Escribe un nombre.";
    else if (
      state.ingredients.some((i) => i.id !== editingId && i.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      next.name = "Ya existe un insumo con ese nombre.";
    }
    if (!(Number(packQty) > 0)) next.packQty = "Debe ser mayor que 0.";
    if (packPrice === "" || !(Number(packPrice) >= 0)) next.packPrice = "Escribe un precio válido.";
    return next;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const existing = editingId ? state.ingredients.find((i) => i.id === editingId) : undefined;
    try {
      upsertIngredient({
        id: editingId ?? undefined,
        name: name.trim(),
        baseUnit,
        packQty: Number(packQty),
        packPrice: Number(packPrice),
        currency: state.controlCurrency,
        notes: notes.trim() || undefined,
        useYieldAdjustedCost: existing?.useYieldAdjustedCost ?? false,
        usableUnitCost: existing?.usableUnitCost,
      });
      toast(editingId ? "Insumo actualizado" : "Insumo guardado");
      resetForm();
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo guardar", "error");
    }
  }

  function remove(ing: Ingredient) {
    try {
      deleteIngredient(ing.id);
      if (editingId === ing.id) resetForm();
      toast(`${ing.name} eliminado`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo eliminar", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Paso 1"
        title="Mis insumos"
        subtitle="Escribe el empaque completo tal como lo compras; el sistema calcula cuánto cuesta cada gramo, mililitro o unidad."
        actions={<TutorialEntry moduleHref="/insumos" />}
      />
      <Banner>
        Conversiones: 1 kg = 1.000 g y 1 L = 1.000 ml. Si pagaste $2 por 1.000 g y ves $2 por gramo,
        revisa la cantidad del empaque.
      </Banner>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Panel className="h-fit lg:sticky lg:top-6">
          <PanelTitle
            aside={editingId ? <Badge tone="warning">Editando</Badge> : undefined}
          >
            {editingId ? "Editar insumo" : "Registrar insumo"}
          </PanelTitle>
          <form className="grid gap-4" onSubmit={onSubmit} noValidate>
            <Field label="Nombre" error={errors.name}>
              <Input
                id="insumo-nombre"
                className="input-manual"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Harina de trigo"
                aria-invalid={Boolean(errors.name)}
                autoComplete="off"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Unidad base">
                <Select
                  className="input-manual"
                  value={baseUnit}
                  onChange={(e) => setBaseUnit(e.target.value as BaseUnit)}
                >
                  <option value="g">Gramos (g)</option>
                  <option value="ml">Mililitros (ml)</option>
                  <option value="unit">Unidades</option>
                </Select>
              </Field>
              <Field label="Cantidad del empaque" error={errors.packQty}>
                <Input
                  className="input-manual num"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={packQty}
                  onChange={(e) => setPackQty(e.target.value)}
                  aria-invalid={Boolean(errors.packQty)}
                />
              </Field>
            </div>
            <Field label={`Precio pagado (${state.controlCurrency})`} error={errors.packPrice}>
              <Input
                className="input-manual num"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={packPrice}
                onChange={(e) => setPackPrice(e.target.value)}
                aria-invalid={Boolean(errors.packPrice)}
              />
            </Field>
            <Field label="Nota (opcional)">
              <Input
                className="input-manual"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Bolsa de 1 kg, proveedor habitual"
              />
            </Field>
            {preview != null ? (
              <Computed
                label="Costo unitario (automático)"
                value={`${formatMoney(preview, state.controlCurrency)} por ${UNIT_LABEL[baseUnit]}`}
              />
            ) : null}
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                {editingId ? "Guardar cambios" : "Guardar insumo"}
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
          <PanelTitle aside={<span className="text-sm text-muted-foreground">{state.ingredients.length} en total</span>}>
            Catálogo
          </PanelTitle>

          {!hydrated ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-14" />
              ))}
            </div>
          ) : state.ingredients.length === 0 ? (
            <Empty>Aún no hay insumos. Empieza por lo que más usas en tus recetas.</Empty>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  type="search"
                  aria-label="Buscar insumo"
                  placeholder="Buscar insumo"
                  className="pl-9"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              {filtered.length === 0 ? (
                <Empty>Ningún insumo coincide con &ldquo;{query}&rdquo;.</Empty>
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {filtered.map((ing) => {
                    const used = usage.get(ing.id) ?? 0;
                    return (
                      <li
                        key={ing.id}
                        className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-foreground">{ing.name}</p>
                          <p className="num text-xs text-muted-foreground">
                            {ing.packQty} {UNIT_LABEL[ing.baseUnit]} ·{" "}
                            {formatMoney(ing.packPrice, state.controlCurrency)}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {ing.useYieldAdjustedCost ? <Badge tone="primary">Con merma</Badge> : null}
                            <Badge>{used === 0 ? "Sin usar" : `${used} receta${used === 1 ? "" : "s"}`}</Badge>
                          </div>
                          {ing.notes ? (
                            <p className="mt-1 text-xs text-muted-foreground">{ing.notes}</p>
                          ) : null}
                        </div>
                        <div className="num rounded-lg border border-computed-border bg-computed px-2.5 py-1.5 text-sm font-semibold text-foreground">
                          {formatMoney(effectiveIngredientCost(ing), state.controlCurrency)}
                          <span className="font-normal text-muted-foreground"> / {UNIT_LABEL[ing.baseUnit]}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Editar ${ing.name}`}
                            onClick={() => startEdit(ing)}
                          >
                            <Pencil className="size-4" aria-hidden />
                          </Button>
                          {used > 0 ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled
                              aria-label={`No se puede eliminar ${ing.name}: está en uso`}
                              title="Está en uso en una receta"
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </Button>
                          ) : (
                            <ConfirmButton
                              label=""
                              ariaLabel={`Eliminar ${ing.name}`}
                              icon={<Trash2 className="size-4" aria-hidden />}
                              onConfirm={() => remove(ing)}
                            />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
