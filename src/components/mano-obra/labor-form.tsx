"use client";

import { TriangleAlert } from "lucide-react";
import { type FormEvent, useMemo, useRef, useState } from "react";
import { useToast } from "@/components/toast";
import { Button, Computed, Field, Input, Legend, Panel, PanelTitle, Segmented } from "@/components/ui";
import { useManoObra } from "@/hooks/use-mano-obra";
import { formatMoney } from "@/lib/format";
import {
  DEFAULT_SCHEDULE,
  HIGH_PRODUCTIVE_PCT,
  costForMinutes,
  hasLaborIssues,
  hourCostPreview,
  isDuplicateLabel,
  scheduleHours,
  validateLabor,
} from "@/lib/labor";

type Mode = "direct" | "schedule";

export function LaborForm() {
  const { state, addLaborRate } = useManoObra();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const control = state.controlCurrency;

  const [label, setLabel] = useState("");
  const [comp, setComp] = useState("");
  const [mode, setMode] = useState<Mode>("direct");
  const [hours, setHours] = useState("");
  const [days, setDays] = useState<string>(DEFAULT_SCHEDULE.daysPerWeek);
  const [perDay, setPerDay] = useState<string>(DEFAULT_SCHEDULE.hoursPerDay);
  const [weeks, setWeeks] = useState<string>(DEFAULT_SCHEDULE.weeks);
  const [pct, setPct] = useState<string>(DEFAULT_SCHEDULE.productivePct);
  const [attempted, setAttempted] = useState(false);

  const schedule = useMemo(
    () =>
      scheduleHours({
        daysPerWeek: Number(days),
        hoursPerDay: Number(perDay),
        weeks: Number(weeks),
        productivePct: Number(pct),
      }),
    [days, perDay, weeks, pct],
  );

  const effectiveHours = mode === "schedule" ? (schedule ? String(schedule.productive) : "") : hours;
  const issues = validateLabor({ label, compensation: comp, hours: effectiveHours });
  const hourCost = hourCostPreview(Number(comp), Number(effectiveHours));
  const duplicate = isDuplicateLabel(state.laborRates, label);
  const highPct = mode === "schedule" && Number(pct) > HIGH_PRODUCTIVE_PCT;
  const freeLabor = comp.trim() !== "" && Number(comp) === 0;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
    if (hasLaborIssues(issues)) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    try {
      addLaborRate({
        label: label.trim(),
        periodCompensation: Number(comp),
        productiveHours: Number(effectiveHours),
      });
      toast(`Tarifa guardada: ${formatMoney(hourCost, control, 2)} por hora`);
      setLabel("");
      setAttempted(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : "No se pudo guardar la tarifa", "error");
    }
  }

  return (
    <Panel className="h-fit xl:sticky xl:top-6">
      <PanelTitle>Nueva tarifa</PanelTitle>
      <form ref={formRef} className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
        <Field label="Para quién o qué rol" error={attempted ? issues.label : null}>
          <Input
            className="input-manual"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Dueño / producción, ayudante, cocinero"
            aria-invalid={Boolean(attempted && issues.label)}
            autoComplete="off"
          />
        </Field>

        <Field
          label={`Cuánto quieres ganar en el periodo (${control})`}
          hint="El sueldo que pagarías a alguien por hacer este trabajo, o lo que necesitas ganar tú."
          error={attempted ? issues.compensation : null}
        >
          <Input
            className="input-manual num"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={comp}
            onChange={(e) => setComp(e.target.value)}
            placeholder="0,00"
            aria-invalid={Boolean(attempted && issues.compensation)}
          />
        </Field>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Horas productivas</p>
          <Segmented
            label="Cómo definir las horas"
            value={mode}
            onChange={setMode}
            options={[
              { value: "direct", label: "Ya las sé" },
              { value: "schedule", label: "Calcular desde mi horario" },
            ]}
            className="w-full"
          />

          {mode === "direct" ? (
            <Field
              label="Horas productivas del periodo"
              hint="Solo las horas en que realmente produces o vendes. Limpiar, comprar y esperar no cuentan."
              error={attempted ? issues.hours : null}
            >
              <Input
                className="input-manual num"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="0"
                aria-invalid={Boolean(attempted && issues.hours)}
              />
            </Field>
          ) : (
            <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Días por semana">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="1" max="7" step="any" value={days} onChange={(e) => setDays(e.target.value)} />
                </Field>
                <Field label="Horas por día">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="1" max="24" step="any" value={perDay} onChange={(e) => setPerDay(e.target.value)} />
                </Field>
                <Field label="Semanas del periodo">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="1" step="any" value={weeks} onChange={(e) => setWeeks(e.target.value)} />
                </Field>
                <Field label="% realmente productivo">
                  <Input className="input-manual num" type="number" inputMode="decimal" min="1" max="100" step="any" value={pct} onChange={(e) => setPct(e.target.value)} />
                </Field>
              </div>
              {schedule ? (
                <p className="text-xs text-muted-foreground">
                  <span className="num text-foreground">{schedule.calendar} h</span> de calendario ×{" "}
                  <span className="num text-foreground">{pct}%</span> ={" "}
                  <span className="num font-semibold text-foreground">{schedule.productive} h productivas</span>
                </p>
              ) : (
                <p role="alert" className="text-xs text-destructive">
                  Revisa el horario: días entre 1 y 7, horas hasta 24 y porcentaje hasta 100.
                </p>
              )}
              {highPct ? (
                <p className="flex items-start gap-1.5 text-xs text-warning-foreground">
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  Más de {HIGH_PRODUCTIVE_PCT}% productivo casi nunca es real. Si lo subes, tu costo por hora baja
                  y tus precios quedan cortos.
                </p>
              ) : null}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3" aria-live="polite">
          <Computed
            label="Costo por hora productiva"
            value={hourCost != null ? formatMoney(hourCost, control, 2) : "—"}
          />
          {hourCost != null && hourCost > 0 ? (
            <ul className="grid grid-cols-3 gap-2 text-center">
              {[15, 30, 60].map((m) => (
                <li key={m} className="rounded-lg border border-border bg-muted/40 px-2 py-1.5">
                  <p className="text-xs text-muted-foreground">{m} min</p>
                  <p className="num text-sm font-medium text-foreground">
                    {formatMoney(costForMinutes(hourCost, m), control, 2)}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
          {freeLabor ? (
            <p className="flex items-start gap-1.5 text-xs text-warning-foreground">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Con 0 tu trabajo cuenta como gratis y el precio no lo cubrirá.
            </p>
          ) : null}
          {duplicate ? (
            <p className="text-xs text-warning-foreground">
              Ya tienes una tarifa con ese nombre. Puedes guardar otra, pero distinguirlas evita confusiones.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3">
          <Button type="submit" className="w-full">
            Guardar tarifa
          </Button>
          <Legend />
        </div>
      </form>
    </Panel>
  );
}
