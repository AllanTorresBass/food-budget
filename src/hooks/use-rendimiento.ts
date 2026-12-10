"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { rendimientoService } from "@/lib/services/rendimiento/RendimientoService";
import type { YieldInput } from "@/types";

export function useRendimiento() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      ingredients: state.ingredients,
      yields: state.yields,
      controlCurrency: state.controlCurrency,
      preview: (grossQty: number, usableQty: number, purchaseCost: number) =>
        rendimientoService.preview(grossQty, usableQty, purchaseCost),
      addYield: (input: YieldInput) => commit((s) => rendimientoService.add(s, input)),
    }),
    [state, hydrated, commit],
  );
}
