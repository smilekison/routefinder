import type { RouteOption } from "@/lib/types";
import { formatMoney } from "@/features/shared/utils/currency";
export function RouteStats({ route }: { route: RouteOption }) {
 return <div className="route-stats"><div><span>Journey total</span><strong>{formatMoney(route.totalCost, route.currency)}</strong></div><div><span>Duration</span><strong>{Math.floor(route.durationMinutes / 60)}h {route.durationMinutes % 60}m</strong></div><div><span>Segments</span><strong>{route.segments.length}</strong></div><div><span>Connection type</span><strong>{route.selfTransfer ? "Separate tickets" : "Single itinerary"}</strong></div></div>;
}
