/** Presentation rounding for UI (not a costing formula). */
export function roundDisplay(value: number, decimals = 4): number {
  const f = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * f) / f;
}

export function formatMoney(
  value: number | string | null | undefined,
  currency = "USD",
  decimals = 4,
): string {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency,
    minimumFractionDigits: Math.min(2, decimals),
    maximumFractionDigits: decimals,
  }).format(n);
}

export function formatPct(value: number | string | null | undefined, decimals = 2): string {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  if (!Number.isFinite(n)) return "—";
  return `${n.toFixed(decimals)}%`;
}

const UNIT_SUFFIX = { g: "g", ml: "ml", unit: "u" } as const;

export function formatQty(value: number, unit: keyof typeof UNIT_SUFFIX): string {
  const n = Number.isFinite(value) ? value : 0;
  const text = new Intl.NumberFormat("es-VE", { maximumFractionDigits: 3 }).format(n);
  return `${text} ${UNIT_SUFFIX[unit]}`;
}

export function formatDate(iso: string, withTime = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
  }).format(date);
}

/** Whole calendar days between `iso` and `now` (0 = today). */
export function daysSince(iso: string, now: number = Date.now()): number {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return 0;
  const today = new Date(now);
  const a = Date.UTC(then.getFullYear(), then.getMonth(), then.getDate());
  const b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function formatRelativeDays(iso: string, now: number = Date.now()): string {
  const days = daysSince(iso, now);
  if (days === 0) return "hoy";
  if (days === 1) return "ayer";
  return `hace ${days} días`;
}

export function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  return typeof value === "number" ? value : Number(value);
}
