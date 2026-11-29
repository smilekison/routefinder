import type { ChecklistItem } from "../types";

export const CHECKLIST_STORAGE_KEY = "routefinder.journey-checklist.v1";

export const checklistItems: ChecklistItem[] = [
  { id: "passport", category: "documents", title: "Check passport validity", detail: "Confirm your travel document meets the destination and transit requirements.", required: true },
  { id: "entry-rules", category: "documents", title: "Verify entry and transit rules", detail: "Check official government guidance for every country on your itinerary.", required: true },
  { id: "booking-names", category: "booking", title: "Match passenger names", detail: "Make sure every booking matches the passenger's travel document.", required: true },
  { id: "baggage", category: "booking", title: "Confirm baggage allowance", detail: "Check cabin and checked baggage rules separately for each airline and ticket.", required: true },
  { id: "seller-terms", category: "booking", title: "Review seller and ticket conditions", detail: "Understand changes, refunds, payment currency and support arrangements.", required: true },
  { id: "connection-buffer", category: "connections", title: "Review every connection window", detail: "Allow time for delays, immigration, baggage collection and re-check-in where applicable.", required: true },
  { id: "airport-change", category: "connections", title: "Check airport and terminal changes", detail: "Confirm whether the connection requires a landside transfer or a different airport.", required: true },
  { id: "separate-tickets", category: "connections", title: "Understand separate-ticket risk", detail: "Independent tickets are not protected connections. A missed onward flight may require a new ticket.", required: true },
  { id: "check-in", category: "airport", title: "Check airline check-in deadlines", detail: "Review online and airport check-in cut-offs for each carrier.", required: false },
  { id: "airport-transfer", category: "airport", title: "Plan your airport transfer", detail: "Check local transport options, journey time and operating hours.", required: false },
  { id: "offline-docs", category: "airport", title: "Keep key documents accessible offline", detail: "Store booking references and essential travel information securely.", required: false },
  { id: "schedule", category: "airport", title: "Recheck flight times before departure", detail: "Confirm schedule changes with the airline or seller before leaving.", required: false }
];

export function getChecklistProgress(raw: string | null): Record<string, boolean> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const allowed = new Set(checklistItems.map(item => item.id));
    return Object.fromEntries(Object.entries(parsed).filter(([key, value]) => allowed.has(key) && typeof value === "boolean"));
  } catch {
    return {};
  }
}

export function getChecklistSummary(progress: Record<string, boolean>) {
  const completed = checklistItems.filter(item => progress[item.id] === true).length;
  return { completed, total: checklistItems.length, percentage: Math.round((completed / checklistItems.length) * 100) };
}
