"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { ventasService } from "@/lib/services/ventas/VentasService";
import type { SaleInput } from "@/types";

export function useVentas() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(() => {
    const rollup = ventasService.totals(state);
    return {
      state,
      hydrated,
      sales: state.sales,
      recipes: state.recipes,
      prices: state.prices,
      controlCurrency: state.controlCurrency,
      ...rollup,
      addSale: (input: SaleInput) => commit((s) => ventasService.add(s, input)),
      deleteSale: (id: string, reason?: string) =>
        commit((s) => ventasService.remove(s, id, reason)),
    };
  }, [state, hydrated, commit]);
}
