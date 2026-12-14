"use client";

import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { TutorialEntry } from "@/components/tutoriales/tutorial-entry";
import { Badge, Button, Empty, Field, PageHeader, Panel, Select, Skeleton } from "@/components/ui";
import { useActividad } from "@/hooks/use-actividad";
import type { ActivityEntity, ActivityEvent } from "@/types";

const ENTITY_LABELS: Record<ActivityEntity, string> = {
  ingredient: "Insumos",
  recipe: "Recetas",
  price: "Precios",
  purchase: "Compras",
  yield: "Rendimiento",
  labor: "Mano de obra",
  sale: "Ventas",
  variance: "Auditoría",
  indirect: "Indirectos",
  system: "Sistema",
};

const dateFormat = new Intl.DateTimeFormat("es-VE", { dateStyle: "medium", timeStyle: "short" });

function toCsv(events: ActivityEvent[]): string {
  const esc = (v: string | number | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = events.map((e) =>
    [
      e.at,
      e.actor,
      e.action,
      e.entity,
      e.entityId,
      e.route,
      e.summary,
      e.reason,
      (e.changes ?? []).map((c) => `${c.field}: ${c.before ?? "∅"} → ${c.after ?? "∅"}`).join(" | "),
    ]
      .map(esc)
      .join(","),
  );
  return [["fecha", "actor", "accion", "entidad", "id", "ruta", "resumen", "motivo", "cambios"].join(","), ...rows].join("\n");
}

export default function ActividadPage() {
  const { events: allEvents, hydrated } = useActividad();
  const [entity, setEntity] = useState<ActivityEntity | "all">("all");

  const events = useMemo(
    () => (entity === "all" ? allEvents : allEvents.filter((e) => e.entity === entity)),
    [allEvents, entity],
  );

  function download() {
    const blob = new Blob([toCsv(events)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `actividad-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Trazabilidad"
        title="Actividad"
        subtitle="Qué cambió, cuándo, dónde y por qué. Cada modificación queda registrada con su valor anterior y el nuevo."
        actions={
          <>
            <TutorialEntry moduleHref="/actividad" />
            <Button variant="secondary" onClick={download} disabled={events.length === 0}>
              <Download className="size-4" aria-hidden />
              Exportar CSV
            </Button>
          </>
        }
      />

      <Panel className="flex flex-col gap-4">
        <Field label="Filtrar por área" className="max-w-xs">
          <Select value={entity} onChange={(e) => setEntity(e.target.value as ActivityEntity | "all")}>
            <option value="all">Todas</option>
            {(Object.keys(ENTITY_LABELS) as ActivityEntity[]).map((key) => (
              <option key={key} value={key}>
                {ENTITY_LABELS[key]}
              </option>
            ))}
          </Select>
        </Field>

        {!hydrated ? (
          <Skeleton className="h-40" />
        ) : events.length === 0 ? (
          <Empty>Aún no hay actividad. Los cambios que hagas aparecerán aquí.</Empty>
        ) : (
          <ol className="flex flex-col divide-y divide-border">
            {events.map((e) => (
              <li key={e.id} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{ENTITY_LABELS[e.entity]}</Badge>
                  <p className="text-sm font-medium text-foreground">{e.summary}</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  <time dateTime={e.at}>{dateFormat.format(new Date(e.at))}</time>
                  <> · <span className="num">{e.actor}</span></>
                  {e.route ? <> · desde <span className="num">{e.route}</span></> : null}
                  {e.reason ? <> · {e.reason}</> : null}
                </p>
                {e.changes && e.changes.length > 0 ? (
                  <ul className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                    {e.changes.map((c) => (
                      <li key={c.field}>
                        {c.field}:{" "}
                        <span className="num">{c.before ?? "—"}</span> →{" "}
                        <span className="num font-medium text-foreground">{c.after ?? "—"}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
