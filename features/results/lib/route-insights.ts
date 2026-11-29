import type { RouteOption } from "@/lib/types";
export type RouteInsight = { kind: "lowest-price"|"fastest"|"lowest-risk"; label: string; route: RouteOption };
export function getRouteInsights(routes: RouteOption[]): RouteInsight[] {
 if (!routes.length) return [];
 const candidates: RouteInsight[] = [];
 const cheapest = [...routes].sort((a,b)=>a.totalCost-b.totalCost)[0];
 const fastest = [...routes].sort((a,b)=>a.durationMinutes-b.durationMinutes)[0];
 const riskOrder = {LOW:0,MEDIUM:1,HIGH:2};
 const safest = [...routes].sort((a,b)=>riskOrder[a.risk]-riskOrder[b.risk] || a.totalCost-b.totalCost)[0];
 candidates.push({kind:"lowest-price",label:"Lowest price",route:cheapest});
 if (fastest.id !== cheapest.id) candidates.push({kind:"fastest",label:"Fastest",route:fastest});
 if (safest.id !== cheapest.id && safest.id !== fastest.id) candidates.push({kind:"lowest-risk",label:"Lowest connection risk",route:safest});
 return candidates;
}
