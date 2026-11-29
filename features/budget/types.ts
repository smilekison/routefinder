export type BudgetCategory = "accommodation" | "food" | "local_transport" | "activities" | "visa" | "insurance" | "other";
export type BudgetLine = { id: string; category: BudgetCategory; label: string; amount: number; currency: string; perPerson: boolean };
export type BudgetSummary = { total: number; perPerson: number; flightCost: number; additionalCost: number; remaining: number; overBudget: boolean };
