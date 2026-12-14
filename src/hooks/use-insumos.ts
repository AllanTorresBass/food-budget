"use client";

import { useMemo } from "react";
import { CloudApiError, cloudFetch } from "@/lib/api/cloud-client";
import { isCloudEnabled } from "@/lib/cloud/feature-flags";
import { useCostingStore } from "@/lib/data/costing-store";
import { insumosLocalService } from "@/lib/services/insumos/InsumosLocalService";
import type { Ingredient, IngredientInput } from "@/types";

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
      upsertIngredient: async (input: IngredientInput): Promise<Ingredient> => {
        if (cloud) {
          try {
            await cloudFetch("/api/v1/insumos", {
              method: "POST",
              body: JSON.stringify(input),
            });
          } catch (err: unknown) {
            // Local MVP still needs to persist in the browser when session/org is missing.
            if (
              !(err instanceof CloudApiError) ||
              (err.status !== 401 && err.status !== 403)
            ) {
              throw err;
            }
          }
          return commit((s) => insumosLocalService.upsert(s, input));
        }
        return commit((s) => insumosLocalService.upsert(s, input));
      },
      deleteIngredient: (id: string, reason?: string) =>
        commit((s) => insumosLocalService.remove(s, id, reason)),
    }),
    [state, hydrated, commit, cloud],
  );
}
