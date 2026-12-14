"use client";

import { FlaskConical } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { AttentionList } from "@/components/home/attention-list";
import { DataTools } from "@/components/home/data-tools";
import { Journey } from "@/components/home/journey";
import { TutorialEntry } from "@/components/tutoriales/tutorial-entry";
import { useToast } from "@/components/toast";
import { Badge, Button, Empty, Field, Input, PageHeader, Panel, PanelTitle, Select, Skeleton, Stat } from "@/components/ui";
import { foodCostSnapshot, replacementCostAlerts } from "@/lib/analytics";
import { presetFor } from "@/lib/business-presets";
import { useSession } from "@/hooks/use-session";
import { formatMoney, formatPct } from "@/lib/format";
import { computeInsights, computeJourney, nextJourneyStep } from "@/lib/insights";
import type { BusinessModel, Currency } from "@/types";

const MODELS: { value: BusinessModel; label: string }[] = [
  { value: "casa", label: "Emprendimiento desde casa" },
  { value: "bodega", label: "Bodega / productos" },
  { value: "panaderia", label: "Panadería" },
  { value: "pasteleria", label: "Pastelería" },
  { value: "hamburgueseria", label: "Hamburguesería" },
  { value: "pizzeria", label: "Pizzería" },
  { value: "restaurante", label: "Restaurante" },
  { value: "cocina_compartida", label: "Cocina compartida" },
  { value: "cocina_fantasma", label: "Cocina fantasma" },
  { value: "otro", label: "Otro" },
];

function LoadingState() {
  return (
    <div aria-busy="true" aria-label="Cargando datos" className="flex flex-col gap-6">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-32" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { state, hydrated, setOrg, loadExample } = useSession();
  const { toast } = useToast();

  const insights = useMemo(() => computeInsights(state), [state]);
  const journey = useMemo(() => computeJourney(state), [state]);
  const next = nextJourneyStep(journey);
  const foodCost = useMemo(() => foodCostSnapshot(state), [state]);
  const replacement = useMemo(() => replacementCostAlerts(state), [state]);
  const preset = presetFor(state.businessModel);

  if (!hydrated) return <LoadingState />;

  const isEmpty = state.ingredients.length === 0 && state.recipes.length === 0;
  const currency = state.controlCurrency;

  if (isEmpty) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          eyebrow="Bienvenido"
          title="Descubre cuánto cuesta producir antes de decidir cuánto cobrar"
          subtitle="Registra tus insumos, arma recetas y obtén un precio con margen real. Todo queda guardado en este navegador."
          actions={<TutorialEntry moduleHref="/" />}
        />
        <Panel className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <h2 className="text-base font-semibold text-foreground">Empieza en dos minutos</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Carga un ejemplo de panquecas para recorrer el flujo completo, o registra tu primer
              insumo desde cero.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                loadExample();
                toast("Ejemplo cargado");
              }}
            >
              <FlaskConical className="size-4" aria-hidden />
              Cargar ejemplo
            </Button>
            <Link
              href="/insumos"
              className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"
            >
              Registrar un insumo
            </Link>
            <Link
              href="/tutoriales?from=empty-state"
              className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-primary hover:underline"
            >
              Ver tutoriales
            </Link>
          </div>
        </Panel>
        <Journey steps={journey} nextKey={next?.key} />
        <DataTools />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={state.orgName}
        title="Resumen de costos"
        subtitle="Qué está al día, qué cambió y cuál es el siguiente paso."
        actions={
          <>
            <TutorialEntry moduleHref="/" />
            {next ? (
              <Link
                href={next.href}
                className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:brightness-110"
              >
                Siguiente: {next.label}
              </Link>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Insumos" value={state.ingredients.length} href="/insumos" />
        <Stat label="Recetas" value={state.recipes.length} href="/recetas" />
        <Stat
          label="Food Cost %"
          value={foodCost.foodCostPct != null ? formatPct(foodCost.foodCostPct, 1) : "—"}
          hint={
            foodCost.netSales > 0
              ? `COGS ${formatMoney(foodCost.cogs, currency, 2)} / ventas ${formatMoney(foodCost.netSales, currency, 2)}`
              : "Registra ventas e inventario"
          }
          href="/inventario"
        />
        <Stat
          label="Contribución"
          value={formatMoney(foodCost.contribution, currency, 2)}
          hint="antes de gastos fijos"
          href="/ventas"
        />
      </div>

      <Panel>
        <PanelTitle aside={<Link href="/caso" className="text-sm font-medium text-primary hover:underline">Caso guiado</Link>}>
          Preset: {preset.label}
        </PanelTitle>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {preset.blurb} Margen orientativo {preset.suggestedMarginPct}%
          {preset.suggestedChannelFeePct > 0
            ? ` · canal ${preset.suggestedChannel} con fee ${preset.suggestedChannelFeePct}%`
            : ` · canal ${preset.suggestedChannel}`}
          . Enfoque: {preset.focus.join(", ")}.
        </p>
        {replacement.length > 0 ? (
          <ul className="mt-3 space-y-1 text-sm text-warning-foreground">
            {replacement.slice(0, 3).map((a) => (
              <li key={a.ingredientId}>
                {a.name}: última compra {formatPct(a.changePct, 1)} vs costo de catálogo — revisa
                costo de reposición.
              </li>
            ))}
          </ul>
        ) : null}
      </Panel>

      <AttentionList insights={insights} />

      <Journey steps={journey} nextKey={next?.key} />

      <Panel>
        <PanelTitle aside={<Link href="/recetas" className="text-sm font-medium text-primary hover:underline">Ver recetas</Link>}>
          Recetas y precios
        </PanelTitle>
        {state.recipes.length === 0 ? (
          <Empty
            action={
              <Link href="/recetas" className="text-sm font-medium text-primary hover:underline">
                Crear receta
              </Link>
            }
          >
            Aún no hay recetas. Crea una para ver su costo por porción.
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="py-2 pr-3 font-semibold">Receta</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Costo / porción</th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">Precio</th>
                  <th scope="col" className="py-2 text-right font-semibold">Margen</th>
                </tr>
              </thead>
              <tbody>
                {state.recipes.map((recipe) => {
                  const price = state.prices.find((p) => p.recipeId === recipe.id);
                  return (
                    <tr key={recipe.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-3 font-medium text-foreground">{recipe.name}</td>
                      <td className="num py-3 pr-3 text-right">{formatMoney(recipe.portionCost, currency)}</td>
                      <td className="num py-3 pr-3 text-right">
                        {price ? formatMoney(price.indicativePrice, currency) : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="py-3 text-right">
                        {price ? (
                          <Badge tone="primary" className="num">{formatPct(price.targetMarginPct, 1)}</Badge>
                        ) : (
                          <Link href={`/precio?receta=${recipe.id}`} className="text-sm font-medium text-primary hover:underline">
                            Definir
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelTitle>Tu negocio</PanelTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre" className="sm:col-span-2">
              <Input
                className="input-manual"
                value={state.orgName}
                onChange={(e) => setOrg(e.target.value, state.controlCurrency, state.businessModel)}
              />
            </Field>
            <Field label="Moneda de control" hint="Moneda en la que se calculan todos los costos.">
              <Select
                className="input-manual"
                value={state.controlCurrency}
                onChange={(e) => setOrg(state.orgName, e.target.value as Currency, state.businessModel)}
              >
                <option value="USD">USD</option>
                <option value="VES">VES</option>
              </Select>
            </Field>
            <Field label="Modelo de negocio">
              <Select
                className="input-manual"
                value={state.businessModel}
                onChange={(e) => setOrg(state.orgName, state.controlCurrency, e.target.value as BusinessModel)}
              >
                {MODELS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </Panel>
        <DataTools />
      </div>
    </div>
  );
}
