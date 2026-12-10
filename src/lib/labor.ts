import { productiveHourCost, roundMoney } from "@/lib/formulas";
import type { LaborRate } from "@/types";

export const MAX_COMPENSATION = 1_000_000_000;
export const MAX_HOURS = 10_000;
/** Above this share of calendar time, "productive" hours stop being believable. */
export const HIGH_PRODUCTIVE_PCT = 85;

export type Schedule = {
  daysPerWeek: number;
  hoursPerDay: number;
  weeks: number;
  productivePct: number;
};

export const DEFAULT_SCHEDULE = { daysPerWeek: "5", hoursPerDay: "8", weeks: "4", productivePct: "65" } as const;

export function scheduleHours(s: Schedule): { calendar: number; productive: number } | null {
  const values = [s.daysPerWeek, s.hoursPerDay, s.weeks, s.productivePct];
  if (values.some((v) => !Number.isFinite(v) || v <= 0)) return null;
  if (s.daysPerWeek > 7 || s.hoursPerDay > 24 || s.productivePct > 100) return null;
  const calendar = s.daysPerWeek * s.hoursPerDay * s.weeks;
  return { calendar, productive: roundMoney(calendar * (s.productivePct / 100), 2) };
}

export function hourCostPreview(compensation: number, hours: number): number | null {
  if (!Number.isFinite(compensation) || !Number.isFinite(hours)) return null;
  if (compensation < 0 || hours <= 0) return null;
  return roundMoney(productiveHourCost(compensation, hours));
}

export function costForMinutes(hourCost: number, minutes: number): number {
  return roundMoney((hourCost * minutes) / 60);
}

export type LaborIssues = { label?: string; compensation?: string; hours?: string };

export function validateLabor(input: { label: string; compensation: string; hours: string }): LaborIssues {
  const issues: LaborIssues = {};
  if (!input.label.trim()) issues.label = "Ponle un nombre a la tarifa";
  const comp = Number(input.compensation);
  if (input.compensation.trim() === "" || !Number.isFinite(comp) || comp < 0) {
    issues.compensation = "Escribe cuánto quieres ganar en el periodo";
  } else if (comp > MAX_COMPENSATION) {
    issues.compensation = "Ese monto parece demasiado alto";
  }
  const hours = Number(input.hours);
  if (input.hours.trim() === "" || !Number.isFinite(hours) || hours <= 0) {
    issues.hours = "Escribe horas mayores que 0";
  } else if (hours > MAX_HOURS) {
    issues.hours = "Ese número de horas es mayor que un periodo real";
  }
  return issues;
}

export function hasLaborIssues(issues: LaborIssues): boolean {
  return Boolean(issues.label || issues.compensation || issues.hours);
}

export type LaborSummary = {
  count: number;
  highest?: LaborRate;
  lowest?: LaborRate;
  averageHourCost: number | null;
  totalHours: number;
};

export function summarizeLabor(rates: LaborRate[]): LaborSummary {
  if (rates.length === 0) return { count: 0, averageHourCost: null, totalHours: 0 };
  const sorted = [...rates].sort((a, b) => b.hourCost - a.hourCost);
  return {
    count: rates.length,
    highest: sorted[0],
    lowest: sorted[sorted.length - 1],
    averageHourCost: rates.reduce((s, r) => s + r.hourCost, 0) / rates.length,
    totalHours: rates.reduce((s, r) => s + r.productiveHours, 0),
  };
}

export function isDuplicateLabel(rates: LaborRate[], label: string): boolean {
  const key = label.trim().toLowerCase();
  return key !== "" && rates.some((r) => r.label.trim().toLowerCase() === key);
}
