"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { comprasService } from "@/lib/services/compras/ComprasService";
import type { PurchaseInput } from "@/types";

export function useCompras() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      purchases: state.purchases,
      ingredients: state.ingredients,
      controlCurrency: state.controlCurrency,
      addPurchase: (input: Omit<PurchaseInput, "controlCurrency">) =>
        commit((s) =>
          comprasService.add(s, { ...input, controlCurrency: s.controlCurrency }),
        ),
    }),
    [state, hydrated, commit],
  );
}
