"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useMemo, useState } from "react";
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
import { useCosting } from "@/lib/costing-context";
import { formatMoney, formatPct } from "@/lib/format";
import { priceFromMarginAndFees, roundMoney } from "@/lib/formulas";
import { scenarioIsStale } from "@/lib/insights";
import type { SalesChannel } from "@/lib/local-costing";

const CHANNELS: { value: SalesChannel; label: string }[] = [
  { value: "mostrador", label: "Mostrador / presencial" },
  { value: "retiro", label: "Retiro" },
  { value: "delivery_propio", label: "Delivery propio" },
  { value: "plataforma", label: "Plataforma / app" },
  { value: "evento", label: "Evento" },
  { value: "otro", label: "Otro" },
];

const channelLabel = (value: SalesChannel) => CHANNELS.find((c) => c.value === value)?.label ?? value;

function PrecioContent() {
  const { state, hydrated, savePrice, repriceScenario } = useCosting();
  const { toast } = useToast();
  const params = useSearchParams();

  const [recipeId, setRecipeId] = useState(params.get("receta") ?? "");
  const [packaging, setPackaging] = useState("0");
  const [other, setOther] = useState("0");
  const [labor, setLabor] = useState("0");
  const [margin, setMargin] = useState("40");
  const [channel, setChannel] = useState<SalesChannel>("mostrador");
  const [fee, setFee] = useState("0");
  const [error, setError] = useState<string | null>(null);

  const recipe = state.recipes.find((r) => r.id === recipeId);
  const marginN = Number(margin);
  const feeN = Number(fee);
  const rateProblem =
    !(marginN >= 0) || !(feeN >= 0)
      ? "Margen y cargo deben ser números positivos."
      : marginN + feeN >= 100
        ? "Margen + cargo del canal debe ser menor que 100%; si no, ningún precio alcanza."
        : null;

  const preview = useMemo(() => {
    if (!recipe || rateProblem) return null;
    try {
      const direct = roundMoney(recipe.portionCost + Number(packaging) + Number(other) + Number(labor));
      const price = roundMoney(priceFromMarginAndFees(direct, marginN, feeN));
      return { direct, price, contribution: roundMoney(price - direct) };
    } catch {
      return null;
    }
  }, [recipe, packaging, other, labor, marginN, feeN, rateProblem]);

  function loadScenario(id: string) {
    const existing = state.prices.find((p) => p.recipeId === id && p.channel === channel);
    setRecipeId(id);
    if (existing) {
      setPackaging(String(existing.packagingPerPortion));
      setOther(String(existing.otherDirectPerPortion));
      setLabor(String(existing.laborPerPortion));
      setMargin(String(existing.targetMarginPct));
      setFee(String(existing.channelFeePct));
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!recipeId) return setError("Selecciona una receta.");
    if (rateProblem) return setError(rateProblem);
    try {
      savePrice({
        recipeId,
        packagingPerPortion: Number(packaging),
        otherDirectPerPortion: Number(other),
        laborPerPortion: Number(labor),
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
                <Link href="/recetas" className="text-sm font-medium text-primary hover:underline">
                  Crear una receta
                </Link>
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
                  <Select className="input-manual" value={channel} onChange={(e) => setChannel(e.target.value as SalesChannel)}>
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
