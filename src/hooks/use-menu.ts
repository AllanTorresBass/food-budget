"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { menuService } from "@/lib/services/menu/MenuService";

export function useMenu() {
  const { state, hydrated } = useCostingStore();

  return useMemo(
    () => ({
      hydrated,
      controlCurrency: state.controlCurrency,
      rows: menuService.matrix(state),
      hasSales: state.sales.length > 0,
    }),
    [state, hydrated],
  );
}
