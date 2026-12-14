"use client";

import { LaborForm } from "@/components/mano-obra/labor-form";
import { LaborRates } from "@/components/mano-obra/labor-rates";
import { TutorialEntry } from "@/components/tutoriales/tutorial-entry";
import { Banner, PageHeader, Skeleton, Stat } from "@/components/ui";
import { useManoObra } from "@/hooks/use-mano-obra";
import { formatMoney } from "@/lib/format";

export default function ManoObraPage() {
  const { hydrated, controlCurrency: control, summary } = useManoObra();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operación"
        title="Mano de obra"
        subtitle="Que el dueño no se pague un salario formal no significa que su trabajo sea gratis. Convierte lo que necesitas ganar en un costo por hora productiva."
        actions={<TutorialEntry moduleHref="/mano-obra" />}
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
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Tarifas" value={summary.count} hint={summary.count === 0 ? "aún sin definir" : "roles valorados"} />
            <Stat
              label="Costo por hora promedio"
              value={summary.averageHourCost != null ? formatMoney(summary.averageHourCost, control, 2) : "—"}
              hint={summary.averageHourCost != null ? `en ${control}` : "se calcula con tus tarifas"}
            />
            <Stat
              label="Tarifa más alta"
              value={summary.highest ? formatMoney(summary.highest.hourCost, control, 2) : "—"}
              hint={summary.highest?.label}
            />
            <Stat
              label="Horas productivas"
              value={summary.count > 0 ? summary.totalHours.toLocaleString("es-VE") : "—"}
              hint={summary.count > 0 ? "sumadas entre tarifas" : undefined}
            />
          </div>

          <Banner tone="warn">
            Si el negocio solo parece rentable porque el dueño trabaja gratis, todavía no conoces su rentabilidad
            económica. Usa horas productivas, no el calendario completo.
          </Banner>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
            <LaborForm />
            <LaborRates />
          </div>
        </>
      )}
    </div>
  );
}
