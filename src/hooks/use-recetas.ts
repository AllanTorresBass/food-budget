"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { recetasService } from "@/lib/services/recetas/RecetasService";
import type { RecipeInput } from "@/types";

export function useRecetas() {
  const { state, hydrated, commit } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      recipes: state.recipes,
      ingredients: state.ingredients,
      controlCurrency: state.controlCurrency,
      previewLineCost: (unit: number, qty: number) => recetasService.previewLineCost(unit, qty),
      previewPortion: (total: number, portions: number) =>
        recetasService.previewPortion(total, portions),
      saveRecipe: (input: RecipeInput) => commit((s) => recetasService.save(s, input)),
      deleteRecipe: (id: string, reason?: string) =>
        commit((s) => recetasService.remove(s, id, reason)),
      recostRecipe: (id: string, reason?: string) =>
        commit((s) => recetasService.recost(s, id, reason)),
    }),
    [state, hydrated, commit],
  );
}
