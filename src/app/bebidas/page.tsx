"use client";

import { useMemo, useState } from "react";
import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import {
  Banner,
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
import { useInsumos } from "@/hooks/use-insumos";
import {
  POUR_LABELS,
  POUR_SIZES_ML,
  type PourKey,
  costPerMlFromBottle,
  pourCost,
  servingsFromBottle,
} from "@/lib/beverages";
import { formatMoney } from "@/lib/format";
import { effectiveIngredientCost } from "@/lib/local-costing";
import { roundDisplay } from "@/lib/format";

const POUR_KEYS = Object.keys(POUR_SIZES_ML) as PourKey[];

export default function BebidasPage() {
  const { state, hydrated } = useInsumos();
  const control = state.controlCurrency;
  const spirits = state.ingredients.filter((i) => i.baseUnit === "ml");

  const [ingredientId, setIngredientId] = useState("");
  const [pourKey, setPourKey] = useState<PourKey>("jigger");
  const [customMl, setCustomMl] = useState("");

  const ingredient = spirits.find((i) => i.id === ingredientId) ?? spirits[0];
  const activeId = ingredient?.id ?? "";

  const calc = useMemo(() => {
    if (!ingredient) return null;
    try {
      const perMl = effectiveIngredientCost(ingredient);
      const ml = customMl.trim() !== "" ? Number(customMl) : POUR_SIZES_ML[pourKey];
      if (!(ml > 0)) return null;
      const cost = pourCost(perMl, ml);
      const servings =
        ingredient.packQty > 0 ? servingsFromBottle(ingredient.packQty, ml) : null;
      return {
        perMl: roundDisplay(perMl, 6),
        ml,
        cost,
        servings,
        bottleCheck:
          ingredient.packQty > 0
            ? costPerMlFromBottle(ingredient.packPrice, ingredient.packQty)
            : null,
      };
    } catch {
      return null;
    }
  }, [ingredient, pourKey, customMl]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operación"
        title="Bebidas"
        subtitle="Convierte el costo por ml de una botella en jigger, shot o copa. Usa solo insumos con unidad ml."
        actions={<TutorialEntry moduleHref="/bebidas" />}
      />

      {!hydrated ? (
        <Skeleton className="h-64" />
      ) : spirits.length === 0 ? (
        <Empty action={<TutorialWhyLink moduleHref="/insumos" />}>
          No hay insumos en ml. Registra una botella en Insumos con unidad base ml (ej. ron 750 ml).
        </Empty>
      ) : (
        <>
          <Banner>
            El costo de la botella ya incluye lo que pagaste. Aquí solo fraccionas por porción de
            servicio — no vuelvas a aplicar merma de cocina encima.
          </Banner>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
            <Panel className="h-fit">
              <PanelTitle>Calculadora de porción</PanelTitle>
              <div className="flex flex-col gap-4">
                <Field label="Botella / insumo (ml)">
                  <Select
                    className="input-manual"
                    value={activeId}
                    onChange={(e) => setIngredientId(e.target.value)}
                  >
                    {spirits.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} · {formatMoney(effectiveIngredientCost(i), control, 4)}/{i.baseUnit}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Porción estándar">
                  <Select
                    className="input-manual"
                    value={pourKey}
                    onChange={(e) => {
                      setPourKey(e.target.value as PourKey);
                      setCustomMl("");
                    }}
                  >
                    {POUR_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {POUR_LABELS[k]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Ml personalizados (opcional)" hint="Deja vacío para usar la porción estándar.">
                  <Input
                    className="input-manual num"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={customMl}
                    onChange={(e) => setCustomMl(e.target.value)}
                    placeholder={String(POUR_SIZES_ML[pourKey])}
                  />
                </Field>
              </div>
            </Panel>

            <div className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat
                  label="Costo / ml"
                  value={calc ? formatMoney(calc.perMl, control, 4) : "—"}
                />
                <Stat
                  label="Costo de la porción"
                  value={calc ? formatMoney(calc.cost, control, 2) : "—"}
                  hint={calc ? `${calc.ml} ml` : undefined}
                />
                <Stat
                  label="Porciones / envase"
                  value={calc?.servings != null ? String(calc.servings) : "—"}
                />
              </div>
              <Panel>
                <PanelTitle>Cómo usarlo en la ficha</PanelTitle>
                <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
                  En Recetas agrega el mismo insumo con cantidad = ml de la porción. El costo de línea
                  coincidirá con el de esta calculadora.
                </p>
                <Computed
                  label="Costo de esta porción"
                  value={calc ? formatMoney(calc.cost, control, 2) : "—"}
                />
              </Panel>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
