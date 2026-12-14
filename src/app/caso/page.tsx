"use client";

import Link from "next/link";
import { TutorialEntry } from "@/components/tutoriales/tutorial-entry";
import { Banner, Badge, PageHeader, Panel, PanelTitle, Skeleton, Stat } from "@/components/ui";
import { useSession } from "@/hooks/use-session";
import { presetFor } from "@/lib/business-presets";
import { formatMoney } from "@/lib/format";

const STEPS = [
  {
    n: 1,
    title: "Mide el rendimiento de la proteína",
    href: "/rendimiento",
    alt: "/procesos",
    altLabel: "o proceso multi-etapa",
    check: (s: { yields: unknown[] }) => s.yields.length > 0,
    detail: "Pesa bruto vs aprovechable. Aplica el costo usable una sola vez al insumo.",
  },
  {
    n: 2,
    title: "Arma la ficha de la hamburguesa (o plato)",
    href: "/recetas",
    check: (s: { recipes: unknown[] }) => s.recipes.length > 0,
    detail: "Elige insumos del catálogo — sin texto libre — y define porciones.",
  },
  {
    n: 3,
    title: "Valora tu hora productiva",
    href: "/mano-obra",
    check: (s: { laborRates: unknown[] }) => s.laborRates.length > 0,
    detail: "Sin mano de obra el margen parece artificial. Incluye al menos la tarifa del dueño.",
  },
  {
    n: 4,
    title: "Precio con canal y margen",
    href: "/precio",
    check: (s: { prices: unknown[] }) => s.prices.length > 0,
    detail: "Usa margen sobre venta + % de plataforma en el denominador, no un markup ×3.",
  },
] as const;

export default function CasoPage() {
  const { state, hydrated } = useSession();
  const preset = presetFor(state.businessModel);
  const doneCount = STEPS.filter((step) => step.check(state)).length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Aprender"
        title="Caso integrado"
        subtitle="Recorrido guiado (módulos M13/M15): proteína → ficha → mano de obra → precio por canal."
        actions={<TutorialEntry moduleHref="/caso" />}
      />

      {!hydrated ? (
        <Skeleton className="h-64" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Pasos completados" value={`${doneCount} / ${STEPS.length}`} />
            <Stat label="Modelo" value={preset.label} />
            <Stat
              label="Margen sugerido"
              value={`${preset.suggestedMarginPct}%`}
              hint={`Canal tipico: ${preset.suggestedChannel}${
                preset.suggestedChannelFeePct
                  ? ` · fee ${preset.suggestedChannelFeePct}%`
                  : ""
              }`}
            />
          </div>

          <Banner>
            Preset de {preset.label}: {preset.blurb} Enfócate en {preset.focus.join(", ")}.
          </Banner>

          <ol className="flex flex-col gap-4">
            {STEPS.map((step) => {
              const done = step.check(state);
              return (
                <li key={step.n}>
                  <Panel>
                    <PanelTitle
                      aside={
                        done ? (
                          <Badge tone="primary">Hecho</Badge>
                        ) : (
                          <Badge>Pendiente</Badge>
                        )
                      }
                    >
                      {step.n}. {step.title}
                    </PanelTitle>
                    <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={step.href}
                        className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:brightness-110"
                      >
                        Ir a {step.href.replace("/", "")}
                      </Link>
                      {"alt" in step && step.alt ? (
                        <Link
                          href={step.alt}
                          className="inline-flex h-9 items-center text-sm font-medium text-primary hover:underline"
                        >
                          {step.altLabel}
                        </Link>
                      ) : null}
                    </div>
                  </Panel>
                </li>
              );
            })}
          </ol>

          {state.recipes[0] ? (
            <Panel>
              <PanelTitle>Tu ficha actual</PanelTitle>
              <p className="text-sm text-muted-foreground">
                {state.recipes[0].name}:{" "}
                <span className="num font-medium text-foreground">
                  {formatMoney(state.recipes[0].portionCost, state.controlCurrency, 2)}
                </span>{" "}
                por porción (v{state.recipes[0].version}).
              </p>
            </Panel>
          ) : null}
        </>
      )}
    </div>
  );
}
