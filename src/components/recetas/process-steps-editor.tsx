"use client";

import { Plus, X } from "lucide-react";
import { Button, Field, Input, Textarea } from "@/components/ui";

export type DraftProcessStep = {
  key: string;
  title: string;
  detail: string;
};

export interface ProcessStepsEditorProps {
  notes: string;
  onNotesChange: (value: string) => void;
  steps: DraftProcessStep[];
  onChange: (steps: DraftProcessStep[]) => void;
  error?: string;
}

let stepSeq = 0;

export function blankProcessStep(): DraftProcessStep {
  stepSeq += 1;
  return { key: `process-${stepSeq}`, title: "", detail: "" };
}

export function ProcessStepsEditor({
  notes,
  onNotesChange,
  steps,
  onChange,
  error,
}: ProcessStepsEditorProps) {
  function updateStep(index: number, patch: Partial<DraftProcessStep>) {
    onChange(steps.map((step, i) => (i === index ? { ...step, ...patch } : step)));
  }

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Proceso de elaboración
      </legend>
      <p className="text-xs text-muted-foreground">
        Protocolo numerado como en la ficha técnica: título corto y detalle de cada etapa.
      </p>

      <Field label="Ajustes técnicos / nota de proceso">
        <Textarea
          className="input-manual"
          rows={3}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Ej. Fermentación natural 48 h en frío, sin levadura comercial…"
        />
      </Field>

      <ol className="grid gap-3">
        {steps.map((step, idx) => (
          <li
            key={step.key}
            className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3"
          >
            <div className="flex items-start gap-2">
              <span
                className="mt-2 flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary"
                aria-hidden
              >
                {idx + 1}
              </span>
              <div className="grid min-w-0 flex-1 gap-2">
                <Field label={`Título del paso ${idx + 1}`}>
                  <Input
                    className="input-manual"
                    value={step.title}
                    onChange={(e) => updateStep(idx, { title: e.target.value })}
                    placeholder="Ej. Autóliosis e integración"
                    autoComplete="off"
                  />
                </Field>
                <Field label="Detalle">
                  <Textarea
                    className="input-manual"
                    rows={3}
                    value={step.detail}
                    onChange={(e) => updateStep(idx, { detail: e.target.value })}
                    placeholder="Describe tiempos, temperaturas y cómo se hace…"
                  />
                </Field>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="mt-1 shrink-0"
                aria-label={`Quitar paso ${idx + 1}`}
                disabled={steps.length === 1 && !step.title && !step.detail}
                onClick={() => {
                  if (steps.length === 1) {
                    onChange([blankProcessStep()]);
                    return;
                  }
                  onChange(steps.filter((_, i) => i !== idx));
                }}
              >
                <X className="size-4" aria-hidden />
              </Button>
            </div>
          </li>
        ))}
      </ol>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        variant="secondary"
        size="sm"
        className="w-fit"
        onClick={() => onChange([...steps, blankProcessStep()])}
      >
        <Plus className="size-4" aria-hidden />
        Agregar paso
      </Button>
    </fieldset>
  );
}
