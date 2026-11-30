import type { RouteOption } from "@/lib/types";
export function getRouteMetrics(routes: RouteOption[]) {
 if (!routes.length) return { cheapest: null, fastest: null, averagePrice: null, selfTransferCount: 0 };
 const cheapest = [...routes].sort((a,b) => a.totalCost-b.totalCost)[0];
 const fastest = [...routes].sort((a,b) => a.durationMinutes-b.durationMinutes)[0];
 return { cheapest, fastest, averagePrice: routes.reduce((sum, route) => sum + route.totalCost, 0) / routes.length, selfTransferCount: routes.filter(route => route.selfTransfer).length };
}
