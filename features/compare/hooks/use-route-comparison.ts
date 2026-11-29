"use client";
import { useEffect, useState } from "react";
import type { RouteOption } from "@/lib/types";
import { getSavedRoutes } from "@/features/saved/lib/saved-routes";
export function useRouteComparison(limit = 4) {
 const [routes,setRoutes] = useState<RouteOption[]>([]);
 useEffect(() => { setRoutes(getSavedRoutes().slice(0,limit)); }, [limit]);
 return routes;
}
