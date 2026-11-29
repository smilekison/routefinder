import type { RouteOption } from "@/lib/types";
export type ResultsSort = "CHEAPEST" | "FASTEST" | "BALANCED";
export type ResultsFilters = { maxPrice?: number; maxDurationHours?: number; risks: string[]; airlines: string[]; includeSelfTransfers: boolean };
export type ResultsSnapshot = { routes: RouteOption[]; provider: string; notice: string; fetchedAt: string };
