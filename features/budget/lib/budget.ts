import type { BudgetLine, BudgetSummary } from "../types";

export const BUDGET_STORAGE_KEY = "routefinder.trip-budget.v1";
const supportedCurrencies = new Set(["EUR", "GBP", "USD"]);
export function normaliseBudgetLines(value: unknown): BudgetLine[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): BudgetLine[] => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    if (typeof row.id !== "string" || typeof row.label !== "string" || typeof row.category !== "string") return [];
    if (!["accommodation", "food", "local_transport", "activities", "visa", "insurance", "other"].includes(row.category)) return [];
    if (typeof row.amount !== "number" || !Number.isFinite(row.amount) || row.amount < 0 || row.amount > 1_000_000 || typeof row.currency !== "string" || !supportedCurrencies.has(row.currency)) return [];
    if (typeof row.perPerson !== "boolean") return [];
    return [{ id: row.id.slice(0, 80), label: row.label.slice(0, 80), category: row.category as BudgetLine["category"], amount: row.amount, currency: row.currency, perPerson: row.perPerson }];
  });
}
export function summariseBudget(lines: BudgetLine[], travellers: number, flightCost: number, budgetLimit: number): BudgetSummary {
  const count = Math.max(1, Math.min(9, Math.floor(Number.isFinite(travellers) ? travellers : 1)));
  const safeFlightCost = Number.isFinite(flightCost) ? Math.max(0, Math.min(flightCost, 1_000_000)) : 0;
  const safeLimit = Number.isFinite(budgetLimit) ? Math.max(0, budgetLimit) : 0;
  const extras = lines.reduce((sum, line) => sum + Math.max(0, Math.min(line.amount, 1_000_000)) * (line.perPerson ? count : 1), 0);
  const total = safeFlightCost + extras;
  return { total, perPerson: total / count, flightCost: safeFlightCost, additionalCost: extras, remaining: safeLimit > 0 ? safeLimit - total : 0, overBudget: safeLimit > 0 && total > safeLimit };
}
