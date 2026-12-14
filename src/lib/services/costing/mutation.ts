import type { ActivityChange, ActivityEntity, CostingState } from "@/types";

export type EventInput = {
  action: string;
  entity: ActivityEntity;
  entityId?: string;
  summary: string;
  reason?: string;
  /** Optional override; Data layer defaults to LOCAL_ACTOR / session user. */
  actor?: string;
  changes?: ActivityChange[];
};

/** Result of a domain mutation before the Data layer commits it. */
export type MutationResult<T = void> = {
  next: CostingState;
  events: EventInput[];
  result?: T;
};

export function changeOf(
  field: string,
  before: string | number | null,
  after: string | number | null,
): ActivityChange {
  return { field, before, after };
}
