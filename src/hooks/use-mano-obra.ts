"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { manoObraService } from "@/lib/services/mano-obra/ManoObraService";
import type { LaborInput } from "@/types";

export function useManoObra() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      laborRates: state.laborRates,
      controlCurrency: state.controlCurrency,
      summary: manoObraService.summary(state),
      addLaborRate: (input: LaborInput) => commit((s) => manoObraService.add(s, input)),
      deleteLaborRate: (id: string, reason?: string) =>
        commit((s) => manoObraService.remove(s, id, reason)),
    }),
    [state, hydrated, commit],
  );
}
