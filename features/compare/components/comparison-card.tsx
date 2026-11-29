import type { RouteOption } from "@/lib/types";
import { formatMoney, formatDuration } from "@/lib/engine/format";
import { StatusPill } from "@/features/shared/components/status-pill";
export function ComparisonCard({ route }: { route: RouteOption }) {
 return <article className="card comparison-card"><div className="comparison-card-heading"><h3>{route.label}</h3><StatusPill tone={route.selfTransfer ? "warning" : "success"}>{route.selfTransfer ? "Separate tickets" : "Single itinerary"}</StatusPill></div><div className="kpi">{formatMoney(route.totalCost,route.currency)}</div><p className="muted">{formatDuration(route.durationMinutes)} · {route.segments.length} flight segments</p><dl className="comparison-facts"><div><dt>Transfer risk</dt><dd>{route.risk}</dd></div><div><dt>Fare quality</dt><dd>{route.dataQuality}</dd></div><div><dt>Known baggage cost</dt><dd>{formatMoney(route.baggageCost,route.currency)}</dd></div><div><dt>Additional transfer cost</dt><dd>{formatMoney(route.transferCost + route.overnightCost,route.currency)}</dd></div></dl>{route.warnings.length > 0 && <p className="muted small">{route.warnings.join(" ")}</p>}</article>;
}
