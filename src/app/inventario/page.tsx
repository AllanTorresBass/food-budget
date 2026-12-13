"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CogsBridge } from "@/components/inventario/cogs-bridge";
import { MovementsList } from "@/components/inventario/movements-list";
import { StockTable } from "@/components/inventario/stock-table";
import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import { Banner, Empty, PageHeader, Panel, Segmented, Skeleton, linkButtonClass } from "@/components/ui";
import { useInventario } from "@/hooks/use-inventario";

type View = "stock" | "moves";

export default function InventarioPage() {
  const { state, hydrated, rows, summary, movements } = useInventario();
  const [view, setView] = useState<View>("stock");
  const negatives = rows.filter((r) => r.status === "negative");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operación"
        title="Inventario y costo de ventas"
        subtitle="Qué tienes, cuánto vale y cuánto te costó vender. Las compras suman stock; cada venta descuenta el consumo de la ficha técnica."
        actions={
          <>
            <TutorialEntry moduleHref="/inventario" />
            <Link href="/compras" className={linkButtonClass.primary}>
              <Plus className="size-4" aria-hidden />
              Registrar compra
            </Link>
          </>
        }
      />

      {!hydrated ? (
        <div className="flex flex-col gap-6">
          <Skeleton className="h-40" />
          <Skeleton className="h-80" />
        </div>
      ) : state.ingredients.length === 0 ? (
        <Empty
          action={
            <span className="flex flex-col items-center gap-2">
              <Link href="/insumos" className={linkButtonClass.primary}>
                Registrar un insumo
              </Link>
              <TutorialWhyLink moduleHref="/insumos" />
            </span>
          }
        >
          El inventario se construye a partir de tus insumos. Registra el primero y luego tus compras.
        </Empty>
      ) : (
        <>
          <CogsBridge summary={summary} currency={state.controlCurrency} />

          {negatives.length > 0 ? (
            <Banner tone="danger">
              {negatives.length === 1
                ? `${negatives[0].ingredient.name} tiene saldo negativo.`
                : `${negatives.length} insumos tienen saldo negativo: ${negatives
                    .slice(0, 3)
                    .map((r) => r.ingredient.name)
                    .join(", ")}${negatives.length > 3 ? "…" : ""}.`}{" "}
              Salió más de lo que registraste como entrada. Revisa compras o salidas antes de confiar en el
              costo de ventas.
            </Banner>
          ) : null}

          {state.movements.length === 0 ? (
            <Banner>
              Aún no hay movimientos. Registra una compra y las existencias se actualizan solas.{" "}
              <Link href="/compras" className="font-medium text-primary underline underline-offset-2">
                Ir a compras
              </Link>
            </Banner>
          ) : null}

          <Panel>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <Segmented
                label="Vista del inventario"
                value={view}
                onChange={setView}
                options={[
                  { value: "stock", label: `Existencias (${rows.length})` },
                  { value: "moves", label: `Movimientos (${state.movements.length})` },
                ]}
              />
              {summary.untrackedCount > 0 && view === "stock" ? (
                <p className="text-xs text-muted-foreground">
                  {summary.untrackedCount} insumo{summary.untrackedCount === 1 ? "" : "s"} sin movimientos
                </p>
              ) : null}
            </div>
            {view === "stock" ? (
              <StockTable rows={rows} currency={state.controlCurrency} />
            ) : (
              <MovementsList
                movements={state.movements}
                ingredients={state.ingredients}
                currency={state.controlCurrency}
              />
            )}
          </Panel>

          <details className="group rounded-xl border border-border bg-card p-4 text-sm">
            <summary className="cursor-pointer list-none font-medium text-foreground [&::-webkit-details-marker]:hidden">
              Cómo leer estos números
            </summary>
            <ul className="mt-3 flex flex-col gap-2 leading-relaxed text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">COGS</span> = inventario inicial + compras −
                inventario final. Hoy asume que empezaste en cero.
              </li>
              <li>
                <span className="font-medium text-foreground">Existencia</span> se valora al costo unitario
                actual de cada insumo, y los saldos negativos cuentan como cero.
              </li>
              <li>
                <span className="font-medium text-foreground">Teórico vs. físico:</span> una diferencia puede
                ser sobreporcionado, error de registro, merma no documentada o ficha desactualizada.
                Investiga antes de ajustar.
              </li>
            </ul>
          </details>
        </>
      )}
    </div>
  );
}
