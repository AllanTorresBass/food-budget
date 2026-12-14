"use client";

import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Badge, Button, Panel, PanelTitle } from "@/components/ui";
import { useToast } from "@/components/toast";
import { usePrecio } from "@/hooks/use-precio";
import { useRecetas } from "@/hooks/use-recetas";
import type { Insight } from "@/lib/insights";

const ICONS = {
  critical: <CircleAlert className="size-4 text-destructive" aria-hidden />,
  warning: <TriangleAlert className="size-4 text-warning" aria-hidden />,
  info: <Info className="size-4 text-muted-foreground" aria-hidden />,
};

const LABELS = { critical: "Crítico", warning: "Atención", info: "Sugerencia" };

export function AttentionList({ insights }: { insights: Insight[] }) {
  const { recostRecipe } = useRecetas();
  const { repriceScenario } = usePrecio();
  const { toast } = useToast();

  function run(insight: Insight) {
    const action = insight.action;
    if (!action) return;
    try {
      if (action.kind === "recost-recipe") {
        recostRecipe(action.recipeId);
        toast("Costos de la receta actualizados");
      } else {
        repriceScenario(action.scenarioId);
        toast("Precio recalculado");
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : "No se pudo aplicar el cambio", "error");
    }
  }

  const actionable = insights.filter((i) => i.severity !== "info").length;

  return (
    <Panel>
      <PanelTitle
        aside={
          actionable > 0 ? (
            <Badge tone="warning">{actionable} por revisar</Badge>
          ) : (
            <Badge tone="primary">Todo al día</Badge>
          )
        }
      >
        Requiere atención
      </PanelTitle>
      {insights.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Tus recetas y precios están sincronizados con los costos actuales.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {insights.map((insight) => (
            <li key={insight.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="mt-0.5">{ICONS[insight.severity]}</span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    <span className="sr-only">{LABELS[insight.severity]}: </span>
                    {insight.title}
                  </p>
                  <p className="text-sm text-muted-foreground">{insight.detail}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2 pl-7 sm:pl-0">
                {insight.action ? (
                  <Button size="sm" onClick={() => run(insight)}>
                    {insight.action.kind === "recost-recipe" ? "Actualizar costos" : "Recalcular precio"}
                  </Button>
                ) : null}
                <Link
                  href={insight.href}
                  className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
                >
                  Ver
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
