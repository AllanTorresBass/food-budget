"use client";

import { useMemo, useState } from "react";
import { QuickInsumoDialog } from "@/components/recetas/quick-insumo-dialog";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { useToast } from "@/components/toast";
import type { BaseUnit, Currency, Ingredient } from "@/types";

const UNIT_LABEL: Record<BaseUnit, string> = { g: "g", ml: "ml", unit: "u" };

export interface IngredientPickerProps {
  value: string;
  onChange: (ingredientId: string) => void;
  ingredients: Ingredient[];
  currency: Currency;
  "aria-label"?: string;
  className?: string;
  /** Ingredient ids already used on other lines (still shown, but can help). */
  excludeIds?: string[];
}

export function IngredientPicker({
  value,
  onChange,
  ingredients,
  currency,
  "aria-label": ariaLabel,
  className,
  excludeIds = [],
}: IngredientPickerProps) {
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [draftName, setDraftName] = useState("");

  const options = useMemo(
    () =>
      ingredients.map((i) => ({
        value: i.id,
        label: `${i.name} (${UNIT_LABEL[i.baseUnit]})`,
        keywords: i.name,
      })),
    [ingredients],
  );

  const existingNames = useMemo(() => ingredients.map((i) => i.name), [ingredients]);

  return (
    <>
      <SearchableSelect
        className={className}
        value={value}
        onChange={onChange}
        options={options}
        placeholder="Buscar insumo…"
        emptyLabel="No hay coincidencias"
        aria-label={ariaLabel}
        createLabel="Nuevo insumo"
        onCreate={(query) => {
          setDraftName(query);
          setCreateOpen(true);
        }}
      />
      <QuickInsumoDialog
        open={createOpen}
        initialName={draftName}
        currency={currency}
        existingNames={existingNames}
        onClose={() => setCreateOpen(false)}
        onError={(message) => toast(message, "error")}
        onCreated={(ing) => {
          if (excludeIds.includes(ing.id)) {
            toast("Este insumo ya está en otra línea", "error");
            return;
          }
          onChange(ing.id);
          toast(`${ing.name} agregado al catálogo`);
        }}
      />
    </>
  );
}
