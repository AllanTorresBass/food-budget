"use client";

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { orgService } from "@/lib/services/org/OrgService";
import type { BusinessModel, Currency } from "@/types";

/** Session/org hook for shell and home — not the god domain API. */
export function useSession() {
  const { state, hydrated, commit, getState } = useCostingStore();

  return useMemo(
    () => ({
      hydrated,
      orgName: state.orgName,
      controlCurrency: state.controlCurrency,
      businessModel: state.businessModel,
      ingredientCount: state.ingredients.length,
      recipeCount: state.recipes.length,
      setOrg: (name: string, currency: Currency, model: BusinessModel) =>
        commit((s) => orgService.setOrg(s, { name, currency, model })),
      loadExample: () => commit((s) => orgService.loadExample(s)),
      resetAll: () => commit(() => orgService.resetAll()),
      importJson: (json: string) => commit(() => orgService.importJson(json)),
      exportJson: () => JSON.stringify(getState(), null, 2),
      state,
    }),
    [state, hydrated, commit, getState],
  );
}
