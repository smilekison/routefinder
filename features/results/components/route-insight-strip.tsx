import type { RouteInsight } from "../lib/route-insights";
import { formatMoney, formatDuration } from "@/lib/engine/format";
export function RouteInsightStrip({insights}:{insights:RouteInsight[]}) {
 if (!insights.length) return null;
 return <section className="route-insight-strip" aria-label="Recommended route highlights">{insights.map(insight=><article className="route-insight" key={insight.kind}><span>{insight.label}</span><strong>{formatMoney(insight.route.totalCost,insight.route.currency)}</strong><small>{insight.route.label}</small><small>{formatDuration(insight.route.durationMinutes)} · {insight.route.risk.toLowerCase()} risk</small></article>)}</section>;
}
