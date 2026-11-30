import type { RouteOption } from "@/lib/types";
import { formatMoney } from "@/features/shared/utils/currency";
import { formatDuration } from "@/lib/engine/format";
export function RouteStats({ route }: { route: RouteOption }) {
 const ticketCount = route.selfTransfer ? route.ticketGroups?.length ?? null : 1;
 const multiCity = route.tripType === "multi_city";
 return <div className="route-stats route-stats-summary">
  <div><span>Journey total</span><strong>{formatMoney(route.totalCost, route.currency)}</strong></div>
  <div><span>{multiCity ? "Flight + connection time" : "Total duration"}</span><strong>{formatDuration(route.durationMinutes)}</strong></div>
  {multiCity && route.totalElapsedMinutes !== undefined && <div><span>Whole trip span</span><strong>{formatDuration(route.totalElapsedMinutes)}</strong></div>}
  <div><span>Segments</span><strong>{route.segments.length}</strong></div>
  <div><span>Tickets</span><strong>{ticketCount === null ? "Unknown" : ticketCount + (ticketCount === 1 ? " booking" : " bookings")}</strong></div>
  <div><span>Connection type</span><strong className={route.selfTransfer ? "connection-unprotected" : "connection-single"}>{multiCity ? "Multi-city · separate legs" : route.selfTransfer ? "Self-transfer · not protected" : "Single-ticket itinerary"}</strong></div>
 </div>;
}
