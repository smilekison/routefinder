export type ChecklistCategory = "documents" | "airport" | "connections" | "booking";
export type ChecklistItem = { id: string; category: ChecklistCategory; title: string; detail: string; required: boolean };
export type ChecklistProgress = Record<string, boolean>;
