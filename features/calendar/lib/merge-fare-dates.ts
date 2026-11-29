import type { FareDate, FarePrice } from "../types";

type ProviderDate = {
 departure_date: string;
 return_date?: string;
 price?: FarePrice;
};

export type ProviderDateResponse = {
 dates?: ProviderDate[];
 [key: string]: unknown;
};

/** Combines independent one-way and fixed-stay provider searches by departure date. */
export function mergeFareDateResponses(
 oneWayResponse: ProviderDateResponse,
 returnResponse?: ProviderDateResponse
): FareDate[] {
 const byDeparture = new Map<string, FareDate>();
 for (const item of oneWayResponse.dates ?? []) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.departure_date)) continue;
  byDeparture.set(item.departure_date, {
   departure_date: item.departure_date,
   price: item.price,
   one_way_price: item.price
  });
 }
 for (const item of returnResponse?.dates ?? []) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.departure_date)) continue;
  const existing = byDeparture.get(item.departure_date) ?? { departure_date: item.departure_date };
  byDeparture.set(item.departure_date, {
   ...existing,
   return_date: item.return_date,
   return_price: item.price
  });
 }
 return [...byDeparture.values()].sort((a,b) => a.departure_date.localeCompare(b.departure_date));
}
