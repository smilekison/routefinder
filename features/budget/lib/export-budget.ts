import type { BudgetLine } from "../types";

function cell(value: string | number): string {
  const text = String(value);
  const safe = /^[=+@-]/.test(text) ? "'" + text : text;
  return '"' + safe.replace(/"/g, '""') + '"';
}

export function budgetToCsv(lines: BudgetLine[], travellers: number, flightCost: number, currency: string): string {
  const count = Math.max(1, Math.min(9, Math.floor(Number.isFinite(travellers) ? travellers : 1)));
  const rows: (string | number)[][] = [
    ["Category", "Expense", "Pricing basis", "Unit amount", "Currency", "Travellers", "Extended amount"],
    ["Flights", "Flight tickets", "Group total", Math.max(0, Number.isFinite(flightCost) ? flightCost : 0), currency, count, Math.max(0, Number.isFinite(flightCost) ? flightCost : 0)]
  ];
  for (const line of lines) {
    rows.push([line.category, line.label, line.perPerson ? "Per person" : "Group total", line.amount, currency, count, line.amount * (line.perPerson ? count : 1)]);
  }
  return rows.map(row => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
