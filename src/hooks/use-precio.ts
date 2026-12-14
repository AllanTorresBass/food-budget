"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { precioService } from "@/lib/services/precio/PrecioService";
import type { PriceInput } from "@/types";

export function usePrecio() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      prices: state.prices,
      recipes: state.recipes,
      businessModel: state.businessModel,
      controlCurrency: state.controlCurrency,
      previewIndicative: (directCost: number, marginPct: number, channelFeePct: number) =>
        precioService.previewIndicative(directCost, marginPct, channelFeePct),
      savePrice: (input: PriceInput) => commit((s) => precioService.save(s, input)),
      repriceScenario: (scenarioId: string, reason?: string) =>
        commit((s) => precioService.reprice(s, scenarioId, reason)),
    }),
    [state, hydrated, commit],
  );
}
