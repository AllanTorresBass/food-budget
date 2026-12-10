"use client";

/**
 * Data layer (local MVP): hydrates/persists CostingState and commits MutationResults.
 * Screens and components must NOT import this — only hooks may.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { emptyState, loadState, saveState, type CostingState } from "@/lib/local-costing";
import { logger } from "@/lib/logger";
import {
  LOCAL_ACTOR,
  ensureEventReason,
  type CostingPort,
} from "@/lib/services/costing/CostingPort";
import type { MutationResult } from "@/lib/services/costing/mutation";
import type { ActivityEvent } from "@/types";

const MAX_EVENTS = 500;

type CostingStoreValue = CostingPort & {
  state: CostingState;
  hydrated: boolean;
};

const CostingStoreContext = createContext<CostingStoreValue | null>(null);

function currentRoute(): string {
  return typeof window === "undefined" ? "" : window.location.pathname;
}

export function CostingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CostingState>(emptyState);
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    const loaded = loadState();
    stateRef.current = loaded;
    // localStorage is only readable after mount
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      saveState(state);
    } catch (error) {
      logger.error("No se pudo guardar en el navegador", { error: String(error) });
    }
  }, [state, hydrated]);

  const commit = useCallback(<T,>(fn: (s: CostingState) => MutationResult<T>): T => {
    const out = fn(stateRef.current);
    const at = new Date().toISOString();
    const route = currentRoute();
    const logged: ActivityEvent[] = out.events.map((e) => ({
      ...e,
      id: crypto.randomUUID(),
      at,
      route,
      actor: e.actor ?? LOCAL_ACTOR,
      reason: ensureEventReason(e.action, e.reason),
    }));
    const next: CostingState = {
      ...out.next,
      events: [...logged, ...out.next.events].slice(0, MAX_EVENTS),
    };
    stateRef.current = next;
    setState(next);
    return out.result as T;
  }, []);

  const getState = useCallback(() => stateRef.current, []);

  const value = useMemo<CostingStoreValue>(
    () => ({
      state,
      hydrated,
      commit,
      getState,
    }),
    [state, hydrated, commit, getState],
  );

  return <CostingStoreContext.Provider value={value}>{children}</CostingStoreContext.Provider>;
}

/** Data-layer accessor — only hooks under `src/hooks/` may call this. */
export function useCostingStore() {
  const ctx = useContext(CostingStoreContext);
  if (!ctx) throw new Error("useCostingStore debe usarse dentro de CostingProvider");
  return ctx;
}
