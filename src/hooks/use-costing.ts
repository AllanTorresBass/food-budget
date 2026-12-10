"use client";

/**
 * Compatibility façade during migration.
 * Prefer feature hooks (`useInsumos`, `useVentas`, …) or `useSession`.
 * Still routes all mutations through feature services (Zod + LocalCostingService).
 */

import { useMemo } from "react";
import { useCostingStore } from "@/lib/data/costing-store";
import { auditoriaService } from "@/lib/services/auditoria/AuditoriaService";
import { comprasService } from "@/lib/services/compras/ComprasService";
import { gastosService } from "@/lib/services/gastos/GastosService";
import { insumosLocalService } from "@/lib/services/insumos/InsumosLocalService";
import { manoObraService } from "@/lib/services/mano-obra/ManoObraService";
import { orgService } from "@/lib/services/org/OrgService";
import { precioService } from "@/lib/services/precio/PrecioService";
import { recetasService } from "@/lib/services/recetas/RecetasService";
import { rendimientoService } from "@/lib/services/rendimiento/RendimientoService";
import { ventasService } from "@/lib/services/ventas/VentasService";
import type {
  BusinessModel,
  Currency,
  Ingredient,
  RecipeFixed,
  SalesChannel,
  YieldStage,
} from "@/types";

export function useCosting() {
  const { state, hydrated, commit, getState } = useCostingStore();

  return useMemo(
    () => ({
      state,
      hydrated,
      setOrg: (name: string, currency: Currency, model: BusinessModel) =>
        commit((s) => orgService.setOrg(s, { name, currency, model })),
      upsertIngredient: (ing: Omit<Ingredient, "id" | "unitCost"> & { id?: string }) =>
        commit((s) => insumosLocalService.upsert(s, ing)),
      deleteIngredient: (id: string, reason?: string) =>
        commit((s) => insumosLocalService.remove(s, id, reason)),
      addYield: (input: {
        ingredientId: string;
        stage: YieldStage;
        grossQty: number;
        usableQty: number;
        purchaseCost: number;
        applyToIngredient: boolean;
        notes?: string;
      }) => commit((s) => rendimientoService.add(s, input)),
      saveRecipe: (input: {
        id?: string;
        name: string;
        portions: number;
        lines: { ingredientId: string; qtyUsed: number }[];
      }): RecipeFixed => commit((s) => recetasService.save(s, input)),
      deleteRecipe: (id: string, reason?: string) =>
        commit((s) => recetasService.remove(s, id, reason)),
      recostRecipe: (id: string, reason?: string) =>
        commit((s) => recetasService.recost(s, id, reason)),
      savePrice: (input: {
        recipeId: string;
        packagingPerPortion: number;
        otherDirectPerPortion: number;
        laborPerPortion: number;
        targetMarginPct: number;
        channel: SalesChannel;
        channelFeePct: number;
      }) => commit((s) => precioService.save(s, input)),
      repriceScenario: (scenarioId: string, reason?: string) =>
        commit((s) => precioService.reprice(s, scenarioId, reason)),
      addPurchase: (input: {
        supplier?: string;
        invoiceCurrency: Currency;
        exchangeRate: number;
        rateSource?: string;
        lines: { ingredientId: string; qty: number; unitPriceOriginal: number }[];
      }) =>
        commit((s) =>
          comprasService.add(s, { ...input, controlCurrency: s.controlCurrency }),
        ),
      addLaborRate: (input: {
        label: string;
        periodCompensation: number;
        productiveHours: number;
      }) => commit((s) => manoObraService.add(s, input)),
      deleteLaborRate: (id: string, reason?: string) =>
        commit((s) => manoObraService.remove(s, id, reason)),
      addSale: (input: {
        channel: SalesChannel;
        lines: { recipeId: string; units: number; netUnitPrice: number }[];
      }) => commit((s) => ventasService.add(s, input)),
      deleteSale: (id: string, reason?: string) =>
        commit((s) => ventasService.remove(s, id, reason)),
      addVariance: (input: {
        ingredientId: string;
        theoreticalQty: number;
        actualQty: number;
        unitCost: number;
        rootCause?: string;
        correctiveAction?: string;
        ownerName?: string;
      }) =>
        commit((s) =>
          auditoriaService.add(s, {
            ...input,
            rootCause: input.rootCause?.trim() || "Sin causa registrada",
          }),
        ),
      addIndirect: (input: {
        label: string;
        amount: number;
        allocationBase: string;
        covers: string;
      }) => commit((s) => gastosService.add(s, input)),
      deleteIndirect: (id: string, reason?: string) =>
        commit((s) => gastosService.remove(s, id, reason)),
      loadExample: () => commit((s) => orgService.loadExample(s)),
      resetAll: () => commit(() => orgService.resetAll()),
      importJson: (json: string) => commit(() => orgService.importJson(json)),
      exportJson: () => JSON.stringify(getState(), null, 2),
    }),
    [state, hydrated, commit, getState],
  );
}

export type UseCostingReturn = ReturnType<typeof useCosting>;
