"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { TutorialEntry, TutorialWhyLink } from "@/components/tutoriales/tutorial-entry";
import { useToast } from "@/components/toast";
import {
  Badge,
  Banner,
  Button,
  Computed,
  Empty,
  Field,
  Input,
  PageHeader,
  Panel,
  PanelTitle,
  Select,
  Skeleton,
} from "@/components/ui";
import { presetFor } from "@/lib/business-presets";
import { usePrecio } from "@/hooks/use-precio";
import { roundDisplay } from "@/lib/format";
import { formatMoney, formatPct } from "@/lib/format";
import { scenarioIsStale } from "@/lib/insights";
import type { PriceScenario, SalesChannel } from "@/types";

const CHANNELS: { value: SalesChannel; label: string }[] = [
  { value: "mostrador", label: "Mostrador / presencial" },
  { value: "retiro", label: "Retiro" },
  { value: "delivery_propio", label: "Delivery propio" },
  { value: "plataforma", label: "Plataforma / app" },
  { value: "evento", label: "Evento" },
  { value: "otro", label: "Otro" },
];

const channelLabel = (value: SalesChannel) => CHANNELS.find((c) => c.value === value)?.label ?? value;

const DEFAULT_FORM = {
  packaging: "0",
  other: "0",
  labor: "0",
  margin: "40",
  fee: "0",
} as const;

function parseNonNeg(raw: string, label: string): number {
  const n = Number(raw);
  if (raw.trim() === "" || !Number.isFinite(n) || n < 0) {
    throw new Error(`${label} debe ser un número mayor o igual a 0.`);
  }
  return n;
}

function applyScenarioFields(
  existing: PriceScenario | undefined,
  setters: {
    setPackaging: (v: string) => void;
    setOther: (v: string) => void;
    setLabor: (v: string) => void;
    setMargin: (v: string) => void;
    setFee: (v: string) => void;
  },
  defaults: { margin: string; fee: string } = {
    margin: DEFAULT_FORM.margin,
    fee: DEFAULT_FORM.fee,
  },
) {
  if (existing) {
    setters.setPackaging(String(existing.packagingPerPortion));
    setters.setOther(String(existing.otherDirectPerPortion));
    setters.setLabor(String(existing.laborPerPortion));
    setters.setMargin(String(existing.targetMarginPct));
    setters.setFee(String(existing.channelFeePct));
    return;
  }
  setters.setPackaging(DEFAULT_FORM.packaging);
  setters.setOther(DEFAULT_FORM.other);
  setters.setLabor(DEFAULT_FORM.labor);
  setters.setMargin(defaults.margin);
  setters.setFee(defaults.fee);
}

function PrecioContent() {
  const { state, hydrated, savePrice, repriceScenario, previewIndicative } = usePrecio();
  const { toast } = useToast();
  const params = useSearchParams();
  const deepLinkRecipe = params.get("receta") ?? "";

  const [recipeId, setRecipeId] = useState("");
  const [packaging, setPackaging] = useState<string>(DEFAULT_FORM.packaging);
  const [other, setOther] = useState<string>(DEFAULT_FORM.other);
  const [labor, setLabor] = useState<string>(DEFAULT_FORM.labor);
  const [margin, setMargin] = useState<string>(DEFAULT_FORM.margin);
  const [channel, setChannel] = useState<SalesChannel>("mostrador");
  const [fee, setFee] = useState<string>(DEFAULT_FORM.fee);
  const [error, setError] = useState<string | null>(null);
  const [deepLinkApplied, setDeepLinkApplied] = useState(false);

  const recipe = state.recipes.find((r) => r.id === recipeId);
  const preset = presetFor(state.businessModel);
  const presetDefaults = {
    margin: String(preset.suggestedMarginPct),
    fee: String(preset.suggestedChannelFeePct),
  };
  const marginN = Number(margin);
  const feeN = Number(fee);
  const rateProblem =
    !(marginN >= 0) || !(feeN >= 0)
      ? "Margen y cargo deben ser números positivos."
      : marginN + feeN >= 100
        ? "Margen + cargo del canal debe ser menor que 100%; si no, ningún precio alcanza."
        : null;

  const fieldSetters = useMemo(
    () => ({ setPackaging, setOther, setLabor, setMargin, setFee }),
    [],
  );

  function findScenario(id: string, ch: SalesChannel) {
    return state.prices.find((p) => p.recipeId === id && p.channel === ch);
  }

  function loadScenario(id: string, ch: SalesChannel = channel) {
    setRecipeId(id);
    setError(null);
    if (!id) {
      setChannel(preset.suggestedChannel);
      applyScenarioFields(undefined, fieldSetters, presetDefaults);
      return;
    }
    const existing = findScenario(id, ch) ?? findScenario(id, preset.suggestedChannel);
    if (existing) {
      setChannel(existing.channel);
      applyScenarioFields(existing, fieldSetters, presetDefaults);
      return;
    }
    setChannel(preset.suggestedChannel);
    applyScenarioFields(undefined, fieldSetters, presetDefaults);
  }

  function onChannelChange(next: SalesChannel) {
    setChannel(next);
    setError(null);
    if (recipeId) {
      applyScenarioFields(findScenario(recipeId, next), fieldSetters, presetDefaults);
    }
  }

  // Deep link /precio?receta=… — load after hydration so scenarios are available
  useEffect(() => {
    if (!hydrated || deepLinkApplied) return;
    if (!deepLinkRecipe) {
      setDeepLinkApplied(true);
      return;
    }
    if (!state.recipes.some((r) => r.id === deepLinkRecipe)) {
      setDeepLinkApplied(true);
      return;
    }
    loadScenario(deepLinkRecipe, channel);
    setDeepLinkApplied(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- apply once when store is ready
  }, [hydrated, deepLinkRecipe, deepLinkApplied, state.recipes, state.prices]);

  const preview = useMemo(() => {
    if (!recipe || rateProblem) return null;
    try {
      const pack = parseNonNeg(packaging, "Empaque");
      const oth = parseNonNeg(other, "Otros directos");
      const lab = parseNonNeg(labor, "Mano de obra");
      const direct = roundDisplay(recipe.portionCost + pack + oth + lab);
      const price = roundDisplay(previewIndicative(direct, marginN, feeN));
      return { direct, price, contribution: roundDisplay(price - direct) };
    } catch {
      return null;
    }
  }, [recipe, packaging, other, labor, marginN, feeN, rateProblem, previewIndicative]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!recipeId) return setError("Selecciona una receta.");
    if (rateProblem) return;
    try {
      const packagingPerPortion = parseNonNeg(packaging, "Empaque");
      const otherDirectPerPortion = parseNonNeg(other, "Otros directos");
      const laborPerPortion = parseNonNeg(labor, "Mano de obra");
      savePrice({
        recipeId,
        packagingPerPortion,
        otherDirectPerPortion,
        laborPerPortion,
        targetMarginPct: marginN,
        channel,
        channelFeePct: feeN,
      });
      toast("Escenario guardado");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
    }
  }

  function onReprice(id: string) {
    try {
      repriceScenario(id);
      toast("Precio recalculado");
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo recalcular", "error");
    }
  }

  const money = (v: number) => formatMoney(v, state.controlCurrency);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Paso 4"
        title="Precio de venta"
        subtitle="Precio = costo directo ÷ (1 − margen − cargo del canal). Margen no es multiplicar por tres, y la contribución no es utilidad neta."
        actions={<TutorialEntry moduleHref="/precio" />}
      />
      <Banner tone="warn">
        Antes de aceptar un precio: ¿están los ingredientes reales, el empaque y las comisiones? ¿El
        mercado lo acepta? ¿Cubre tus gastos generales y tu trabajo?
      </Banner>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <Panel className="h-fit lg:sticky lg:top-6">
          <PanelTitle>Escenario</PanelTitle>
          {!hydrated ? (
            <Skeleton className="h-64" />
          ) : state.recipes.length === 0 ? (
            <Empty
              action={
                <span className="flex flex-col items-center gap-2">
                  <Link href="/recetas" className="text-sm font-medium text-primary hover:underline">
                    Crear una receta
                  </Link>
                  <TutorialWhyLink moduleHref="/recetas" />
                </span>
              }
            >
              Necesitas al menos una receta costeada.
            </Empty>
          ) : (
            <form className="grid gap-4" onSubmit={onSubmit} noValidate>
              <Field label="Receta">
                <Select className="input-manual" value={recipeId} onChange={(e) => loadScenario(e.target.value)}>
                  <option value="">Seleccionar…</option>
                  {state.recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({money(r.portionCost)} / porción)
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Empaque / porción">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="0" step="any" value={packaging} onChange={(e) => setPackaging(e.target.value)} />
                </Field>
                <Field label="Otros directos">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="0" step="any" value={other} onChange={(e) => setOther(e.target.value)} />
                </Field>
                <Field label="Mano de obra / porción">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="0" step="any" value={labor} onChange={(e) => setLabor(e.target.value)} />
                </Field>
                <Field label="Margen objetivo %">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="0" max="99.99" step="any" value={margin} onChange={(e) => setMargin(e.target.value)} aria-invalid={Boolean(rateProblem)} />
                </Field>
                <Field label="Canal">
                  <Select className="input-manual" value={channel} onChange={(e) => onChannelChange(e.target.value as SalesChannel)}>
                    {CHANNELS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Cargo del canal %">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="0" max="99.99" step="any" value={fee} onChange={(e) => setFee(e.target.value)} aria-invalid={Boolean(rateProblem)} />
                </Field>
              </div>
              {rateProblem ? (
                <p role="alert" className="text-xs text-destructive">
                  {rateProblem}
                </p>
              ) : null}
              {preview ? (
                <div className="grid grid-cols-3 gap-2">
                  <Computed label="Directo" value={money(preview.direct)} />
                  <Computed label="Precio" value={money(preview.price)} />
                  <Computed label="Contribución" value={money(preview.contribution)} />
                </div>
              ) : null}
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <Button type="submit">Guardar escenario</Button>
            </form>
          )}
        </Panel>

        <Panel>
          <PanelTitle aside={<span className="text-sm text-muted-foreground">{state.prices.length} en total</span>}>
            Escenarios guardados
          </PanelTitle>
          {!hydrated ? (
            <Skeleton className="h-32" />
          ) : state.prices.length === 0 ? (
            <Empty>Aún no hay escenarios. Define el primero con el formulario.</Empty>
          ) : (
            <ul className="flex flex-col gap-3">
              {state.prices.map((p) => {
                const r = state.recipes.find((x) => x.id === p.recipeId);
                const stale = r ? scenarioIsStale(p, r) : false;
                return (
                  <li key={p.id} className="rounded-lg border border-border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{r?.name ?? "Receta eliminada"}</p>
                        <p className="text-xs text-muted-foreground">
                          {channelLabel(p.channel)} · margen <span className="num">{formatPct(p.targetMarginPct, 1)}</span> · cargo{" "}
                          <span className="num">{formatPct(p.channelFeePct, 1)}</span>
                        </p>
                      </div>
                      <p className="num text-xl font-semibold text-primary">{money(p.indicativePrice)}</p>
                    </div>
                    <p className="num mt-1 text-xs text-muted-foreground">
                      Directo {money(p.directCost)} · contribución {money(p.contribution)}
                    </p>
                    {stale ? (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning-foreground">
                        <Badge tone="warning">Desactualizado</Badge>
                        <span className="flex-1">La receta cambió después de calcular este precio.</span>
                        <Button size="sm" onClick={() => onReprice(p.id)}>
                          <RefreshCw className="size-4" aria-hidden />
                          Recalcular
                        </Button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

export default function PrecioPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <PrecioContent />
    </Suspense>
  );
}
