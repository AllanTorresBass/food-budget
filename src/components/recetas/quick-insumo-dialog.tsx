"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Computed, Field, Input, Select } from "@/components/ui";
import { useInsumos } from "@/hooks/use-insumos";
import { formatMoney } from "@/lib/format";
import type { BaseUnit, Currency, Ingredient } from "@/types";

export interface QuickInsumoDialogProps {
  open: boolean;
  initialName?: string;
  currency: Currency;
  existingNames: string[];
  onClose: () => void;
  onCreated: (ingredient: Ingredient) => void;
  onError?: (message: string) => void;
}

type FormErrors = Partial<Record<"name" | "packQty" | "packPrice", string>>;

export function QuickInsumoDialog({
  open,
  initialName = "",
  currency,
  existingNames,
  onClose,
  onCreated,
  onError,
}: QuickInsumoDialogProps) {
  const { upsertIngredient, previewUnitCost } = useInsumos();
  const titleId = useId();
  const [mounted, setMounted] = useState(false);

  const [name, setName] = useState(initialName);
  const [baseUnit, setBaseUnit] = useState<BaseUnit>("g");
  const [packQty, setPackQty] = useState("1000");
  const [packPrice, setPackPrice] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setName(initialName);
    setBaseUnit("g");
    setPackQty("1000");
    setPackPrice("");
    setErrors({});
    setSaving(false);
  }, [open, initialName]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const qty = Number(packQty);
  const price = Number(packPrice);
  const preview =
    packPrice !== "" && qty > 0 && price >= 0
      ? (() => {
          try {
            return previewUnitCost(price, qty);
          } catch {
            return null;
          }
        })()
      : null;

  function validate(): FormErrors {
    const next: FormErrors = {};
    const trimmed = name.trim();
    if (!trimmed) next.name = "Escribe un nombre.";
    else if (existingNames.some((n) => n.toLowerCase() === trimmed.toLowerCase())) {
      next.name = "Ya existe un insumo con ese nombre.";
    }
    if (!(Number(packQty) > 0)) next.packQty = "Debe ser mayor que 0.";
    if (packPrice === "" || !(Number(packPrice) >= 0)) next.packPrice = "Escribe un precio válido.";
    return next;
  }

  async function save() {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const created = await upsertIngredient({
        name: name.trim(),
        baseUnit,
        packQty: Number(packQty),
        packPrice: Number(packPrice),
        currency,
        useYieldAdjustedCost: false,
      });
      onCreated(created);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "No se pudo guardar el insumo.";
      setErrors({ name: message });
      onError?.(message);
      setSaving(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/70 px-4 py-6 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="rise w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl"
      >
        <h2 id={titleId} className="text-base font-semibold text-foreground">
          Nuevo insumo
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Regístralo con el empaque que compras; luego elígelo en la receta.
        </p>

        {/* Not a <form>: this dialog is opened from inside the recipe form; nested forms are ignored by the browser. */}
        <div className="mt-4 grid gap-3">
          <Field label="Nombre" error={errors.name}>
            <Input
              className="input-manual"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Harina de trigo"
              aria-invalid={Boolean(errors.name)}
              autoComplete="off"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void save();
                }
              }}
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
            <Field label="Cant. empaque" error={errors.packQty}>
              <Input
                className="input-manual num"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={packQty}
                onChange={(e) => setPackQty(e.target.value)}
                aria-invalid={Boolean(errors.packQty)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void save();
                  }
                }}
              />
            </Field>
          </div>
          <Field label={`Precio pagado (${currency})`} error={errors.packPrice}>
            <Input
              className="input-manual num"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={packPrice}
              onChange={(e) => setPackPrice(e.target.value)}
              aria-invalid={Boolean(errors.packPrice)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void save();
                }
              }}
            />
          </Field>

          {preview != null ? (
            <Computed label="Costo / unidad base" value={formatMoney(preview, currency)} />
          ) : null}

          <div className="mt-1 flex gap-2">
            <Button type="button" className="flex-1" disabled={saving} onClick={() => void save()}>
              {saving ? "Guardando…" : "Crear y usar"}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
              Cancelar
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
