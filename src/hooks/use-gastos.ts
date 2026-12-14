"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { gastosService } from "@/lib/services/gastos/GastosService";
import type { IndirectInput } from "@/types";

export function useGastos() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      indirectExpenses: state.indirectExpenses,
      controlCurrency: state.controlCurrency,
      total: gastosService.total(state),
      addIndirect: (input: IndirectInput) => commit((s) => gastosService.add(s, input)),
      deleteIndirect: (id: string, reason?: string) =>
        commit((s) => gastosService.remove(s, id, reason)),
    }),
    [state, hydrated, commit],
  );
}
