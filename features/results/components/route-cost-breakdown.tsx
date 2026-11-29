import type { RouteOption } from "@/lib/types";
import { formatMoney } from "@/lib/engine/format";

export function RouteCostBreakdown({ route }: { route: RouteOption }) {
  const rows = [
    { label: "Flight tickets", value: route.ticketPrice },
    { label: "Checked baggage", value: route.baggageCost },
    { label: "Ground transfers", value: route.transferCost },
    { label: "Overnight costs", value: route.overnightCost }
  ];
  const knownTotal = rows.reduce((sum, row) => sum + row.value, 0);
  const otherCosts = route.totalCost - knownTotal;
  if (Math.abs(otherCosts) > 0.005) rows.push({ label: otherCosts > 0 ? "Other / unclassified costs" : "Provider adjustment", value: otherCosts });
  const visibleRows = rows.filter(row => row.value !== 0);
  return <section className="route-cost-breakdown" aria-label="Estimated journey cost breakdown">
    <div className="route-cost-heading"><strong>Estimated cost breakdown</strong><span className="muted small">Currency: {route.currency}</span></div>
    <div className="route-cost-rows">{visibleRows.map(row => <div className="route-cost-row" key={row.label}><span>{row.label}</span><strong>{formatMoney(row.value, route.currency)}</strong></div>)}</div>
    <div className="route-cost-total"><span>Total estimated journey cost</span><strong>{formatMoney(route.totalCost, route.currency)}</strong></div>
    <p className="muted small">Only costs returned or estimated by the provider are shown. Meals, local transport, visa fees and other personal expenses may not be included.</p>
  </section>;
}
