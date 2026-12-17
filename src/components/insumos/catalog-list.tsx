"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CatalogRow } from "@/components/insumos/catalog-row";
import { Button, Empty, Field, Input, Select } from "@/components/ui";
import { effectiveIngredientCost } from "@/lib/local-costing";
import type { BaseUnit, Currency, Ingredient } from "@/types";

type UnitFilter = "all" | BaseUnit;
type UsageFilter = "all" | "used" | "unused";
type MermaFilter = "all" | "with" | "without";
type SortKey =
  | "name-asc"
  | "name-desc"
  | "unitCost-desc"
  | "unitCost-asc"
  | "packPrice-desc"
  | "packPrice-asc";

const SORT_LABEL: Record<SortKey, string> = {
  "name-asc": "A → Z",
  "name-desc": "Z → A",
  "unitCost-desc": "mayor costo unitario",
  "unitCost-asc": "menor costo unitario",
  "packPrice-desc": "mayor precio de empaque",
  "packPrice-asc": "menor precio de empaque",
};

interface LetterGroup {
  letter: string;
  items: Ingredient[];
}

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function sectionLetter(name: string): string {
  const first = Array.from(name.trim())[0];
  if (!first) return "#";
  const upper = first.toLocaleUpperCase("es");
  if (upper === "Ñ") return "Ñ";
  const base = upper.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return /^[A-Z]$/.test(base) ? base : "#";
}

function letterDomId(letter: string): string {
  if (letter === "#") return "insumo-letra-num";
  if (letter === "Ñ") return "insumo-letra-enie";
  return `insumo-letra-${letter}`;
}

function compareByName(a: Ingredient, b: Ingredient): number {
  const primary = a.name.localeCompare(b.name, "es", { sensitivity: "base", numeric: true });
  if (primary !== 0) return primary;
  return a.name.localeCompare(b.name, "es", { numeric: true });
}

function compareIngredients(a: Ingredient, b: Ingredient, sort: SortKey): number {
  const name = compareByName(a, b);
  if (sort === "name-asc") return name;
  if (sort === "name-desc") return -name;
  if (sort === "unitCost-asc" || sort === "unitCost-desc") {
    const delta = effectiveIngredientCost(a) - effectiveIngredientCost(b);
    const signed = sort === "unitCost-asc" ? delta : -delta;
    return signed !== 0 ? signed : name;
  }
  const delta = a.packPrice - b.packPrice;
  const signed = sort === "packPrice-asc" ? delta : -delta;
  return signed !== 0 ? signed : name;
}

function groupByLetter(items: Ingredient[]): LetterGroup[] {
  const groups: LetterGroup[] = [];
  for (const item of items) {
    const letter = sectionLetter(item.name);
    const last = groups[groups.length - 1];
    if (last?.letter === letter) last.items.push(item);
    else groups.push({ letter, items: [item] });
  }
  return groups;
}

function resultLabel(shown: number, total: number, sort: SortKey): string {
  const noun = total === 1 ? "insumo" : "insumos";
  const count = shown === total ? `${total} ${noun}` : `${shown} de ${total} ${noun}`;
  return `${count} · orden ${SORT_LABEL[sort]}`;
}

export interface CatalogListProps {
  ingredients: Ingredient[];
  usage: Map<string, number>;
  currency: Currency;
  onEdit: (ingredient: Ingredient) => void;
  onDelete: (ingredient: Ingredient) => void;
}

export function CatalogList({ ingredients, usage, currency, onEdit, onDelete }: CatalogListProps) {
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState<UnitFilter>("all");
  const [usageFilter, setUsageFilter] = useState<UsageFilter>("all");
  const [merma, setMerma] = useState<MermaFilter>("all");
  const [sort, setSort] = useState<SortKey>("name-asc");

  const visible = useMemo(() => {
    const q = fold(query.trim());
    const list = ingredients.filter((ingredient) => {
      if (unit !== "all" && ingredient.baseUnit !== unit) return false;
      if (merma === "with" && !ingredient.useYieldAdjustedCost) return false;
      if (merma === "without" && ingredient.useYieldAdjustedCost) return false;
      const used = (usage.get(ingredient.id) ?? 0) > 0;
      if (usageFilter === "used" && !used) return false;
      if (usageFilter === "unused" && used) return false;
      if (q && !fold(ingredient.name).includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => compareIngredients(a, b, sort));
  }, [ingredients, query, unit, usageFilter, merma, sort, usage]);

  const byName = sort === "name-asc" || sort === "name-desc";
  const groups = byName ? groupByLetter(visible) : null;
  const showLetters = (groups?.length ?? 0) > 1;
  const filtersActive =
    query.trim().length > 0 || unit !== "all" || usageFilter !== "all" || merma !== "all";

  function clearFilters() {
    setQuery("");
    setUnit("all");
    setUsageFilter("all");
    setMerma("all");
  }

  function jumpToLetter(letter: string) {
    document.getElementById(letterDomId(letter))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-4">
      {ingredients.length > 0 ? (
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_18rem]">
            <Field label="Buscar">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  type="search"
                  aria-label="Buscar insumo"
                  placeholder="Nombre del insumo"
                  className="pl-9"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                />
              </div>
            </Field>
            <Field label="Orden">
              <Select
                aria-label="Ordenar catálogo"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
              >
                <optgroup label="Nombre">
                  <option value="name-asc">A → Z</option>
                  <option value="name-desc">Z → A</option>
                </optgroup>
                <optgroup label="Costo unitario">
                  <option value="unitCost-desc">Costo unitario: mayor primero</option>
                  <option value="unitCost-asc">Costo unitario: menor primero</option>
                </optgroup>
                <optgroup label="Precio del empaque">
                  <option value="packPrice-desc">Precio del empaque: mayor primero</option>
                  <option value="packPrice-asc">Precio del empaque: menor primero</option>
                </optgroup>
              </Select>
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Unidad">
              <Select
                aria-label="Filtrar por unidad"
                value={unit}
                onChange={(e) => setUnit(e.target.value as UnitFilter)}
              >
                <option value="all">Todas</option>
                <option value="g">Gramos (g)</option>
                <option value="ml">Mililitros (ml)</option>
                <option value="unit">Unidades</option>
              </Select>
            </Field>
            <Field label="Uso en recetas">
              <Select
                aria-label="Filtrar por uso en recetas"
                value={usageFilter}
                onChange={(e) => setUsageFilter(e.target.value as UsageFilter)}
              >
                <option value="all">Todos</option>
                <option value="used">En recetas</option>
                <option value="unused">Sin usar</option>
              </Select>
            </Field>
            <Field label="Merma">
              <Select
                aria-label="Filtrar por merma"
                value={merma}
                onChange={(e) => setMerma(e.target.value as MermaFilter)}
              >
                <option value="all">Todas</option>
                <option value="with">Con merma</option>
                <option value="without">Sin merma</option>
              </Select>
            </Field>
          </div>

          {showLetters && groups ? (
            <nav aria-label="Saltar a una letra" className="flex flex-wrap gap-1">
              {groups.map((group) => (
                <button
                  key={group.letter}
                  type="button"
                  className="inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-border bg-card px-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                  onClick={() => jumpToLetter(group.letter)}
                >
                  {group.letter}
                </button>
              ))}
            </nav>
          ) : null}

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {resultLabel(visible.length, ingredients.length, sort)}
            </p>
            {filtersActive ? (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {visible.length === 0 ? (
        <Empty>
          {filtersActive
            ? "Ningún insumo coincide con los filtros."
            : "Aún no hay insumos. Empieza por lo que más usas en tus recetas."}
        </Empty>
      ) : showLetters && groups ? (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <section key={group.letter} id={letterDomId(group.letter)} className="scroll-mt-24">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-primary">
                {group.letter}
              </h3>
              <ul className="flex flex-col divide-y divide-border">
                {group.items.map((ingredient) => (
                  <CatalogRow
                    key={ingredient.id}
                    ingredient={ingredient}
                    usedIn={usage.get(ingredient.id) ?? 0}
                    currency={currency}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {visible.map((ingredient) => (
            <CatalogRow
              key={ingredient.id}
              ingredient={ingredient}
              usedIn={usage.get(ingredient.id) ?? 0}
              currency={currency}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
