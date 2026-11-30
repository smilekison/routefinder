/**
 * Canonical URL builders shared by feature entry points.
 * Keep query-string construction in one place so route hand-offs stay safe.
 */
export function buildSearchHref(params: {
  origin?: string;
  destination?: string;
  departureDate?: string;
} = {}): string {
  const query = new URLSearchParams();
  if (params.origin?.trim()) query.set("origin", params.origin.trim().toUpperCase());
  if (params.destination?.trim()) query.set("destination", params.destination.trim().toUpperCase());
  if (params.departureDate?.trim()) query.set("departureDate", params.departureDate.trim());
  const suffix = query.toString();
  return suffix ? `/search?${suffix}` : "/search";
}
