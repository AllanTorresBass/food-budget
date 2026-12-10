"use client";

import Link from "next/link";
import { Banner, Button, Field, Input, PageHeader, Panel, Select } from "@/components/ui";
import { useCosting } from "@/lib/costing-context";
import { formatMoney } from "@/lib/format";
import type { BusinessModel, Currency } from "@/lib/local-costing";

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

export default function HomePage() {
  const { state, hydrated, setOrg, loadExample, resetAll } = useCosting();

  if (!hydrated) {
    return <p className="text-sm text-[var(--muted)]">Cargando…</p>;
  }

  return (
    <div>
      <PageHeader
        title="Costear primero. Cobrar después."
        subtitle="Digitaliza el método de Aprende a Costear y Costear para Crecer: mide, registra y decide con datos reales — no con supuestos."
        actions={
          <>
            <Button type="button" variant="secondary" onClick={loadExample}>
              Cargar ejemplo
            </Button>
            <Button type="button" variant="ghost" onClick={resetAll}>
              Reiniciar
            </Button>
          </>
        }
      />

      <Banner>
        Regla principal: no empieces preguntando cuánto cobrar. Primero descubre cuánto cuesta producir.
        Amarillo = dato manual. Verde = cálculo automático.
      </Banner>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Tu negocio</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre">
              <Input
                className="input-manual"
                value={state.orgName}
                onChange={(e) => setOrg(e.target.value, state.controlCurrency, state.businessModel)}
              />
            </Field>
            <Field label="Moneda de control">
              <Select
                className="input-manual"
                value={state.controlCurrency}
                onChange={(e) =>
                  setOrg(state.orgName, e.target.value as Currency, state.businessModel)
                }
              >
                <option value="USD">USD</option>
                <option value="VES">VES</option>
              </Select>
            </Field>
            <Field label="Modelo de negocio">
              <Select
                className="input-manual sm:col-span-2"
                value={state.businessModel}
                onChange={(e) =>
                  setOrg(state.orgName, state.controlCurrency, e.target.value as BusinessModel)
                }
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

        <Panel>
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl">Estado actual</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-black/5 p-3">
              <dt className="text-[var(--muted)]">Insumos</dt>
              <dd className="text-2xl font-semibold">{state.ingredients.length}</dd>
            </div>
            <div className="rounded-lg bg-black/5 p-3">
              <dt className="text-[var(--muted)]">Recetas</dt>
              <dd className="text-2xl font-semibold">{state.recipes.length}</dd>
            </div>
            <div className="rounded-lg bg-black/5 p-3">
              <dt className="text-[var(--muted)]">Compras</dt>
              <dd className="text-2xl font-semibold">{state.purchases.length}</dd>
            </div>
            <div className="rounded-lg bg-black/5 p-3">
              <dt className="text-[var(--muted)]">Ventas</dt>
              <dd className="text-2xl font-semibold">{state.sales.length}</dd>
            </div>
          </dl>
        </Panel>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/insumos", step: "1", title: "Insumos", desc: "Costo por g, ml o unidad" },
          { href: "/rendimiento", step: "2", title: "Rendimiento", desc: "Merma sin doble conteo" },
          { href: "/recetas", step: "3", title: "Recetas", desc: "Ficha y costo por porción" },
          { href: "/precio", step: "4", title: "Precio", desc: "Margen y canal" },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 transition hover:border-[var(--accent)]"
          >
            <p className="text-xs font-bold text-[var(--accent)]">Paso {card.step}</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-lg">{card.title}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{card.desc}</p>
          </Link>
        ))}
      </div>

      {state.recipes[0] ? (
        <Panel className="mt-6">
          <h2 className="mb-2 font-[family-name:var(--font-display)] text-xl">Última receta</h2>
          <p className="text-sm text-[var(--muted)]">{state.recipes[0].name}</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatMoney(state.recipes[0].portionCost, state.controlCurrency)} / porción
          </p>
        </Panel>
      ) : null}
    </div>
  );
}
