"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";

export function useActividad() {
  const { state, hydrated } = useCostingStore();

  return useMemo(
    () => ({
      hydrated,
      events: state.events,
    }),
    [state.events, hydrated],
  );
}
