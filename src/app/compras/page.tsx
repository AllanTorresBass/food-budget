"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PurchaseForm } from "@/components/compras/purchase-form";
import { PurchaseHistory } from "@/components/compras/purchase-history";
import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import { Banner, Empty, PageHeader, Skeleton, Stat, linkButtonClass } from "@/components/ui";
import { useCompras } from "@/hooks/use-compras";
import { formatMoney, formatRelativeDays } from "@/lib/format";
import { purchaseTotalControl } from "@/lib/purchases";

export default function ComprasPage() {
  const { state, hydrated } = useCompras();
  const control = state.controlCurrency;

  const spent = state.purchases.reduce((s, p) => s + purchaseTotalControl(p), 0);
  const suppliers = new Set(state.purchases.map((p) => p.supplier).filter(Boolean)).size;
  const last = state.purchases.reduce<string | undefined>(
    (latest, p) => (!latest || p.purchasedAt > latest ? p.purchasedAt : latest),
    undefined,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operación"
        title="Compras"
        subtitle="Registra lo que pagaste, en qué moneda y con qué tasa. Cada compra actualiza el costo del insumo y deja el rastro para justificarlo."
        actions={
          <>
            <TutorialEntry moduleHref="/compras" />
            <Link href="/inventario" className={linkButtonClass.secondary}>
              Ver inventario
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </>
        }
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
          Para registrar una compra primero necesitas al menos un insumo en tu catálogo.
        </Empty>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Compras" value={state.purchases.length} hint="facturas registradas" />
            <Stat label="Gasto acumulado" value={formatMoney(spent, control, 2)} hint={`en ${control}`} />
            <Stat label="Proveedores" value={suppliers} hint="con nombre registrado" />
            <Stat
              label="Última compra"
              value={last ? formatRelativeDays(last) : "—"}
              hint={last ? undefined : "aún sin registros"}
            />
          </div>

          <Banner>
            Guardamos la moneda original, la tasa y la fuente de cada factura. El costo unitario del
            catálogo se actualiza con el total convertido a {control}.
          </Banner>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
            <PurchaseForm />
            <PurchaseHistory />
          </div>
        </>
      )}
    </div>
  );
}
