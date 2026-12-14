"use client";

import Link from "next/link";
import { TutorialEntry } from "@/components/tutoriales/tutorial-entry";
import { Banner, Button, ConfirmButton, PageHeader, Panel } from "@/components/ui";
import { useSession } from "@/hooks/use-session";
import { formatMoney } from "@/lib/format";

export default function EjemploPage() {
  const { state, loadExample } = useSession();
  const recipe = state.recipes.find((r) => r.name.includes("panquecas")) ?? state.recipes[0];
  const price = recipe ? state.prices.find((p) => p.recipeId === recipe.id) : undefined;
  const hasData = state.ingredients.length + state.recipes.length > 0;

  const loadButton = hasData ? (
    <ConfirmButton
      label="Cargar / restaurar ejemplo"
      ariaLabel="Cargar ejemplo y reemplazar datos actuales"
      title="Reemplaza todos los datos actuales"
      onConfirm={loadExample}
    />
  ) : (
    <Button type="button" onClick={loadExample}>
      Cargar / restaurar ejemplo
    </Button>
  );

  return (
    <div>
      <PageHeader
        title="Ejemplo resuelto"
        subtitle="Caso ficticio de mezcla para panquecas del manual Aprende a Costear. Cárgalo, experimenta con celdas amarillas y observa cómo cambian los verdes."
        actions={
          <>
            <TutorialEntry moduleHref="/ejemplo" />
            {loadButton}
          </>
        }
      />
      <Banner>
        Insumos del ejemplo: Harina 1.000 g $2 · Leche 1.000 ml $1,50 · Huevo 12 und $3 · Azúcar 1.000 g $1,20.
        Uso: 300 g · 250 ml · 2 und · 30 g → ~6 porciones.
      </Banner>

      {!recipe ? (
        <Panel className="mt-6">
          <p className="text-sm text-[var(--muted)]">Aún no hay ejemplo cargado.</p>
          <Button className="mt-3" type="button" onClick={loadExample}>
            Cargar ahora
          </Button>
        </Panel>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Panel>
            <h2 className="font-[family-name:var(--font-display)] text-xl">{recipe.name}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{recipe.portions} porciones</p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-left text-xs uppercase text-[var(--muted)]">
                  <th className="py-2">Insumo</th>
                  <th>Usado</th>
                  <th>Costo</th>
                </tr>
              </thead>
              <tbody>
                {recipe.lines.map((l) => {
                  const ing = state.ingredients.find((i) => i.id === l.ingredientId);
                  return (
                    <tr key={l.id} className="border-b border-[var(--line)]/60">
                      <td className="py-2">{ing?.name}</td>
                      <td>
                        {l.qtyUsed} {ing?.baseUnit}
                      </td>
                      <td className="font-mono">{formatMoney(l.lineCost, state.controlCurrency)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-4 text-lg font-semibold">
              Total {formatMoney(recipe.totalCost, state.controlCurrency)} · porción{" "}
              {formatMoney(recipe.portionCost, state.controlCurrency)}
            </p>
          </Panel>
          <Panel>
            <h2 className="font-[family-name:var(--font-display)] text-xl">Precio orientativo</h2>
            {price ? (
              <>
                <p className="mt-3 text-3xl font-semibold text-[var(--accent)]">
                  {formatMoney(price.indicativePrice, state.controlCurrency)}
                </p>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Directo {formatMoney(price.directCost, state.controlCurrency)} · contribución{" "}
                  {formatMoney(price.contribution, state.controlCurrency)}
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-[var(--muted)]">Sin escenario de precio. Ve a Precio.</p>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/insumos" className="rounded-lg bg-black/5 px-3 py-2 text-sm font-semibold">
                Ver insumos
              </Link>
              <Link href="/recetas" className="rounded-lg bg-black/5 px-3 py-2 text-sm font-semibold">
                Ver receta
              </Link>
              <Link href="/precio" className="rounded-lg bg-black/5 px-3 py-2 text-sm font-semibold">
                Ajustar precio
              </Link>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
