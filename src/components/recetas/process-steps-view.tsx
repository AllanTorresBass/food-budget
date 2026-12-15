import type { RecipeProcessStep } from "@/types";

export interface ProcessStepsViewProps {
  notes?: string;
  steps?: RecipeProcessStep[];
}

export function ProcessStepsView({ notes, steps }: ProcessStepsViewProps) {
  const hasNotes = Boolean(notes?.trim());
  const hasSteps = Boolean(steps && steps.length > 0);
  if (!hasNotes && !hasSteps) return null;

  return (
    <div className="mt-3 border-t border-border pt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Proceso de elaboración
      </p>
      {hasNotes ? (
        <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{notes}</p>
      ) : null}
      {steps && steps.length > 0 ? (
        <ol className="mt-2 flex flex-col gap-2">
          {steps.map((step, idx) => (
            <li key={step.id} className="text-sm">
              <p className="font-medium text-foreground">
                <span className="num text-primary">{idx + 1}.</span> {step.title}
              </p>
              <p className="mt-0.5 whitespace-pre-wrap text-muted-foreground">{step.detail}</p>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
