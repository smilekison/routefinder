import type { SearchRequest, RouteOption } from "@/lib/types";
export type SearchResponse = { provider: string; routes: RouteOption[]; notice?: string; meta?: Record<string, unknown> };
export async function requestFlightSearch(request: SearchRequest, signal?: AbortSignal): Promise<SearchResponse> {
 const response = await fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), cache: "no-store", signal });
 const payload = await response.json().catch(() => ({}));
 if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Unable to search flights. Please try again.");
 return payload as SearchResponse;
}
