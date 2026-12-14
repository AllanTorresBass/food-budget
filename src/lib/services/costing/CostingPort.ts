import type { CostingState } from "@/types";
import type { MutationResult } from "@/lib/services/costing/mutation";

/**
 * Data-port contract so Phase B can swap localStorage for Neon without rewriting services.
 */
export type CostingPort = {
  getState: () => CostingState;
  commit: <T>(fn: (state: CostingState) => MutationResult<T>) => T;
};

/** Local MVP actor until Better Auth user id is available on cloud cutover. */
export const LOCAL_ACTOR = "local-user";

/** High-impact actions that must carry an explicit why (`reason`). */
export const REASON_REQUIRED_ACTIONS = new Set([
  "ingredient.deleted",
  "recipe.deleted",
  "recipe.recosted",
  "price.recalculated",
  "sale.deleted",
  "labor.deleted",
  "indirect.deleted",
  "variance.recorded",
  "system.imported",
  "system.reset",
  "system.example-loaded",
]);

export function ensureEventReason(action: string, reason?: string): string | undefined {
  if (!REASON_REQUIRED_ACTIONS.has(action)) return reason;
  const trimmed = reason?.trim();
  if (trimmed) return trimmed;
  return "Sin motivo indicado";
}
