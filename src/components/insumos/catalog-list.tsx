"use client";

import { Pencil, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge, Button, ConfirmButton, Empty, Input, Select } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import { effectiveIngredientCost } from "@/lib/local-costing";
import type { BaseUnit, Currency, Ingredient } from "@/types";

type UnitFilter = "all" | BaseUnit;
type UsageFilter = "all" | "used" | "unused";
type MermaFilter = "all" | "with" | "without";
type SortKey = "name" | "unitCost" | "packPrice";

const UNIT_LABEL: Record<BaseUnit, string> = { g: "g", ml: "ml", unit: "unidad" };

export interface CatalogListProps {
  ingredients: Ingredient[];
  usage: Map<string, number>;
  currency: Currency;
  onEdit: (ing: Ingredient) => void;
  onDelete: (ing: Ingredient) => void;
}

export function CatalogList({ ingredients, usage, currency, onEdit, onDelete }: CatalogListProps) {
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState<UnitFilter>("all");
  const [usageFilter, setUsageFilter] = useState<UsageFilter>("all");
  const [merma, setMerma] = useState<MermaFilter>("all");
  const [sort, setSort] = useState<SortKey>("name");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ingredients.filter((ing) => {
      if (unit !== "all" && ing.baseUnit !== unit) return false;
      if (merma === "with" && !ing.useYieldAdjustedCost) return false;
      if (merma === "without" && ing.useYieldAdjustedCost) return false;
      const used = (usage.get(ing.id) ?? 0) > 0;
      if (usageFilter === "used" && !used) return false;
      if (usageFilter === "unused" && used) return false;
      if (q && !ing.name.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === "unitCost") {
        return effectiveIngredientCost(b) - effectiveIngredientCost(a);
      }
      if (sort === "packPrice") return b.packPrice - a.packPrice;
      return a.name.localeCompare(b.name, "es");
    });
  }, [ingredients, query, unit, usageFilter, merma, sort, usage]);

  const filtersActive =
    query.trim().length > 0 || unit !== "all" || usageFilter !== "all" || merma !== "all";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <div className="relative min-w-0 flex-1 sm:min-w-[12rem]">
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
        <Select
          aria-label="Filtrar por unidad"
          className="sm:w-36"
          value={unit}
          onChange={(e) => setUnit(e.target.value as UnitFilter)}
        >
          <option value="all">Toda unidad</option>
          <option value="g">Gramos (g)</option>
          <option value="ml">Mililitros (ml)</option>
          <option value="unit">Unidades</option>
        </Select>
        <Select
          aria-label="Filtrar por uso en recetas"
          className="sm:w-40"
          value={usageFilter}
          onChange={(e) => setUsageFilter(e.target.value as UsageFilter)}
        >
          <option value="all">Todo uso</option>
          <option value="used">En recetas</option>
          <option value="unused">Sin usar</option>
        </Select>
        <Select
          aria-label="Filtrar por merma"
          className="sm:w-40"
          value={merma}
          onChange={(e) => setMerma(e.target.value as MermaFilter)}
        >
          <option value="all">Toda merma</option>
          <option value="with">Con merma</option>
          <option value="without">Sin merma</option>
        </Select>
        <Select
          aria-label="Ordenar catálogo"
          className="sm:w-44"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
        >
          <option value="name">Por nombre</option>
          <option value="unitCost">Mayor costo unitario</option>
          <option value="packPrice">Mayor precio empaque</option>
        </Select>
      </div>

      {visible.length === 0 ? (
        <Empty>
          {filtersActive
            ? "Ningún insumo coincide con los filtros."
            : "Aún no hay insumos. Empieza por lo que más usas en tus recetas."}
        </Empty>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {visible.map((ing) => {
            const used = usage.get(ing.id) ?? 0;
            return (
              <li
                key={ing.id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{ing.name}</p>
                  <p className="num text-xs text-muted-foreground">
                    {ing.packQty} {UNIT_LABEL[ing.baseUnit]} · {formatMoney(ing.packPrice, currency)}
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
                  {formatMoney(effectiveIngredientCost(ing), currency)}
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    / {UNIT_LABEL[ing.baseUnit]}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Editar ${ing.name}`}
                    onClick={() => onEdit(ing)}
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
                      onConfirm={() => onDelete(ing)}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
