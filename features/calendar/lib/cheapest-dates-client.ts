import type { CheapestDatesRequest, CheapestDatesResponse } from "../types";
export async function fetchCheapestDates(request: CheapestDatesRequest, signal?: AbortSignal): Promise<CheapestDatesResponse> {
 const response = await fetch("/api/cheapest-dates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), cache: "no-store", signal });
 const payload = await response.json().catch(() => ({}));
 if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Unable to retrieve flexible-date fares.");
 return payload as CheapestDatesResponse;
}
