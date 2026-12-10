"use client";

import { useMemo } from "react";
import { isCloudEnabled } from "@/lib/cloud/feature-flags";
import { cloudFetch } from "@/lib/api/cloud-client";
import { useCostingStore } from "@/lib/data/costing-store";
import { insumosLocalService } from "@/lib/services/insumos/InsumosLocalService";
import type { IngredientInput } from "@/types";

export function useInsumos() {
  const { state, hydrated, commit } = useCostingStore();
  const cloud = isCloudEnabled("insumos");

  return useMemo(
    () => ({
      state,
      hydrated,
      cloud,
      ingredients: state.ingredients,
      recipes: state.recipes,
      controlCurrency: state.controlCurrency,
      previewUnitCost: (packPrice: number, packQty: number) =>
        insumosLocalService.previewUnitCost(packPrice, packQty),
      upsertIngredient: async (input: IngredientInput) => {
        if (cloud) {
          await cloudFetch("/api/v1/insumos", {
            method: "POST",
            body: JSON.stringify(input),
          });
          // Keep local adapter in sync until full cloud read path lands.
          commit((s) => insumosLocalService.upsert(s, input));
          return;
        }
        commit((s) => insumosLocalService.upsert(s, input));
      },
      deleteIngredient: (id: string, reason?: string) =>
        commit((s) => insumosLocalService.remove(s, id, reason)),
    }),
    [state, hydrated, commit, cloud],
  );
}
