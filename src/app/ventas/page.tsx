"use client";

import Link from "next/link";
import { ProductBreakdown } from "@/components/ventas/product-breakdown";
import { SaleForm } from "@/components/ventas/sale-form";
import { SalesHistory } from "@/components/ventas/sales-history";
import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import { Banner, Empty, PageHeader, Skeleton, Stat, linkButtonClass } from "@/components/ui";
import { useVentas } from "@/hooks/use-ventas";
import { formatMoney, formatPct, formatRelativeDays } from "@/lib/format";

export default function VentasPage() {
  const { state, hydrated, totals } = useVentas();
  const control = state.controlCurrency;
  const last = state.sales.reduce<string | undefined>(
    (latest, s) => (!latest || s.soldAt > latest ? s.soldAt : latest),
    undefined,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operación"
        title="Ventas y contribución"
        subtitle="Contribución unitaria = precio neto − costo variable. Registra cada venta con el costo del momento para comparar productos y canales con datos del mismo periodo."
        actions={<TutorialEntry moduleHref="/ventas" />}
      />

      {!hydrated ? (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      ) : state.recipes.length === 0 ? (
        <Empty
          action={
            <span className="flex flex-col items-center gap-2">
              <Link href="/recetas" className={linkButtonClass.primary}>
                Armar una receta
              </Link>
              <TutorialWhyLink moduleHref="/recetas" />
            </span>
          }
        >
          Para registrar una venta primero necesitas al menos una receta con su costo por porción.
        </Empty>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Ventas"
              value={totals.count}
              hint={last ? `última ${formatRelativeDays(last)}` : "aún sin registros"}
            />
            <Stat
              label="Venta neta"
              value={formatMoney(totals.revenue, control, 2)}
              hint={`${totals.units.toLocaleString("es-VE")} unidades`}
            />
            <Stat label="Contribución" value={formatMoney(totals.contribution, control, 2)} hint="antes de gastos fijos" />
            <Stat
              label="Margen de contribución"
              value={totals.marginPct != null ? formatPct(totals.marginPct, 0) : "—"}
              hint="de cada venta neta"
            />
          </div>

          {totals.contribution < 0 ? (
            <Banner tone="danger">
              Tus ventas registradas cuestan más de lo que cobran. Revisa los precios en{" "}
              <Link href="/precio" className="font-medium underline underline-offset-2">
                Precio
              </Link>{" "}
              antes de seguir vendiendo así.
            </Banner>
          ) : (
            <Banner>
              Cada venta guarda el costo variable del momento: si luego cambias una receta, el historial no se
              reescribe.
            </Banner>
          )}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
            <SaleForm />
            <SalesHistory />
          </div>

          <ProductBreakdown />
        </>
      )}
    </div>
  );
}
