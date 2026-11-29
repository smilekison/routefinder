import type { RouteOption } from "@/lib/types";
import { formatAirport } from "@/features/search/lib/airport-directory";
export function routesToCsv(routes: RouteOption[]): string {
 const rows = [["Route","Total price","Currency","Duration minutes","Risk","Separate tickets","Data quality","Flight segments"], ...routes.map(route => [route.segments.length ? formatAirport(route.segments[0].from) + " → " + formatAirport(route.segments.at(-1)!.to) : route.label, String(route.totalCost), route.currency, String(route.durationMinutes), route.risk, String(route.selfTransfer), route.dataQuality, route.segments.map(segment => [segment.carrier, segment.flightNumber ?? "", formatAirport(segment.from) + " → " + formatAirport(segment.to)].join(" ")).join(" | ")])];
 return rows.map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(",")).join("\r\n");
}
export function downloadRoutesCsv(routes: RouteOption[], filename = "routefinder-results.csv"): void {
 const blob = new Blob([routesToCsv(routes)], { type: "text/csv;charset=utf-8" });
 const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
}
