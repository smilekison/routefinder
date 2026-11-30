import type { SearchRequest, RouteOption } from "@/lib/types";
import { normaliseSearchRequest } from "./normalise-search";
export type SearchResponse = { provider: string; routes: RouteOption[]; notice?: string; meta?: Record<string, unknown> };
export async function requestFlightSearch(request: SearchRequest, signal?: AbortSignal): Promise<SearchResponse> {
 const safeRequest = normaliseSearchRequest(request);
 const response = await fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(safeRequest), cache: "no-store", signal });
 const payload = await response.json().catch(() => ({}));
 if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Unable to search flights. Please try again.");
 return payload as SearchResponse;
}
