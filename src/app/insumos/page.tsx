"use client";

import { type FormEvent, useMemo, useState } from "react";
import { CatalogList } from "@/components/insumos/catalog-list";
import { TutorialEntry } from "@/components/tutoriales/tutorial-entry";
import { useToast } from "@/components/toast";
import {
  Badge,
  Banner,
  Button,
  Computed,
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
import type { BaseUnit, Ingredient } from "@/types";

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

  const usage = useMemo(() => {
    const map = new Map<string, number>();
    for (const recipe of state.recipes) {
      for (const line of recipe.lines) {
        map.set(line.ingredientId, (map.get(line.ingredientId) ?? 0) + 1);
      }
    }
    return map;
  }, [state.recipes]);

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
          ) : (
            <CatalogList
              ingredients={state.ingredients}
              usage={usage}
              currency={state.controlCurrency}
              onEdit={startEdit}
              onDelete={remove}
            />
          )}
        </Panel>
      </div>
    </div>
  );
}
