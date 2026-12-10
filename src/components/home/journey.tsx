import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { Panel } from "@/components/ui";
import type { JourneyStep } from "@/lib/insights";
import { cn } from "@/lib/utils/cn";

export function Journey({ steps, nextKey }: { steps: JourneyStep[]; nextKey?: string }) {
  return (
    <Panel>
      <h2 className="mb-4 text-base font-semibold text-foreground">Tu recorrido</h2>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => {
          const isNext = step.key === nextKey;
          return (
            <li key={step.key}>
              <Link
                href={step.href}
                aria-current={isNext ? "step" : undefined}
                className={cn(
                  "group flex h-full flex-col gap-2 rounded-lg border p-3 transition-colors",
                  isNext
                    ? "border-primary bg-primary-soft"
                    : "border-border bg-card hover:border-muted-foreground/40",
                )}
              >
                <span className="flex items-center justify-between">
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                      step.done
                        ? "bg-primary text-primary-foreground"
                        : "border border-border text-muted-foreground",
                    )}
                  >
                    {step.done ? <Check className="size-3.5" aria-hidden /> : i + 1}
                  </span>
                  {step.optional ? (
                    <span className="text-xs text-muted-foreground">Opcional</span>
                  ) : isNext ? (
                    <ArrowRight className="size-4 text-primary" aria-hidden />
                  ) : null}
                </span>
                <span className="text-sm font-medium text-foreground">{step.label}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  {step.description}
                </span>
                <span className="sr-only">{step.done ? "Completado" : "Pendiente"}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
