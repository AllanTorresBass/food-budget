"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge, Button, ConfirmButton } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import { effectiveIngredientCost } from "@/lib/local-costing";
import type { BaseUnit, Currency, Ingredient } from "@/types";

const UNIT_LABEL: Record<BaseUnit, string> = { g: "g", ml: "ml", unit: "unidad" };

export interface CatalogRowProps {
  ingredient: Ingredient;
  usedIn: number;
  currency: Currency;
  onEdit: (ingredient: Ingredient) => void;
  onDelete: (ingredient: Ingredient) => void;
}

export function CatalogRow({ ingredient, usedIn, currency, onEdit, onDelete }: CatalogRowProps) {
  return (
    <li className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{ingredient.name}</p>
        <p className="num text-xs text-muted-foreground">
          {ingredient.packQty} {UNIT_LABEL[ingredient.baseUnit]} ·{" "}
          {formatMoney(ingredient.packPrice, currency)}
        </p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {ingredient.useYieldAdjustedCost ? <Badge tone="primary">Con merma</Badge> : null}
          <Badge>
            {usedIn === 0 ? "Sin usar" : `${usedIn} receta${usedIn === 1 ? "" : "s"}`}
          </Badge>
        </div>
        {ingredient.notes ? (
          <p className="mt-1 text-xs text-muted-foreground">{ingredient.notes}</p>
        ) : null}
      </div>
      <div className="num rounded-lg border border-computed-border bg-computed px-2.5 py-1.5 text-sm font-semibold text-foreground">
        {formatMoney(effectiveIngredientCost(ingredient), currency)}
        <span className="font-normal text-muted-foreground">
          {" "}
          / {UNIT_LABEL[ingredient.baseUnit]}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Editar ${ingredient.name}`}
          onClick={() => onEdit(ingredient)}
        >
          <Pencil className="size-4" aria-hidden />
        </Button>
        {usedIn > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            disabled
            aria-label={`No se puede eliminar ${ingredient.name}: está en uso`}
            title="Está en uso en una receta"
          >
            <Trash2 className="size-4" aria-hidden />
          </Button>
        ) : (
          <ConfirmButton
            label=""
            ariaLabel={`Eliminar ${ingredient.name}`}
            icon={<Trash2 className="size-4" aria-hidden />}
            onConfirm={() => onDelete(ingredient)}
          />
        )}
      </div>
    </li>
  );
}
