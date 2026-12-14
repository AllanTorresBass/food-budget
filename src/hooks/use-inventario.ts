"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { inventarioService } from "@/lib/services/inventario/InventarioService";

export function useInventario() {
  const { state, hydrated } = useCostingStore();

  return useMemo(() => {
    const { rows, summary, movements } = inventarioService.stock(state);
    return {
      state,
      hydrated,
      controlCurrency: state.controlCurrency,
      rows,
      summary,
      movements,
      ingredients: state.ingredients,
    };
  }, [state, hydrated]);
}
