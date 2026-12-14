"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { auditoriaService } from "@/lib/services/auditoria/AuditoriaService";
import type { VarianceInput } from "@/types";

export function useAuditoria() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      ingredients: state.ingredients,
      variances: state.variances,
      controlCurrency: state.controlCurrency,
      previewVariance: (theoreticalQty: number, actualQty: number, unitCost: number) =>
        auditoriaService.previewVariance(theoreticalQty, actualQty, unitCost),
      addVariance: (input: VarianceInput) => commit((s) => auditoriaService.add(s, input)),
    }),
    [state, hydrated, commit],
  );
}
