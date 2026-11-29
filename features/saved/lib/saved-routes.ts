import type { RouteOption } from "@/lib/types";
import { MAX_SAVED_ROUTES, SAVED_ROUTES_STORAGE_KEY } from "@/features/shared/constants";
import { readStorage, writeStorage } from "@/features/shared/utils/storage";
function isRouteOption(value: unknown): value is RouteOption {
 if (!value || typeof value !== "object") return false;
 const route = value as Partial<RouteOption>;
 return typeof route.id === "string" && typeof route.label === "string" &&
  Array.isArray(route.segments) && Array.isArray(route.groundLegs) &&
  Number.isFinite(route.totalCost) && Number.isFinite(route.durationMinutes) &&
  typeof route.currency === "string" && ["LOW","MEDIUM","HIGH"].includes(String(route.risk)) &&
  Array.isArray(route.warnings) && Array.isArray(route.sources) &&
  ["LIVE","ESTIMATE","DEMO"].includes(String(route.dataQuality));
}
export function getSavedRoutes(): RouteOption[] {
 return readStorage<unknown[]>(SAVED_ROUTES_STORAGE_KEY,[]).filter(isRouteOption).slice(0,MAX_SAVED_ROUTES);
}
export function saveRoute(route: RouteOption): RouteOption[] {
 const current = getSavedRoutes();
 const next = [route,...current.filter(item => item.id !== route.id)].slice(0,MAX_SAVED_ROUTES);
 writeStorage(SAVED_ROUTES_STORAGE_KEY,next);
 return next;
}
export function removeSavedRoute(id: string): RouteOption[] {
 const next = getSavedRoutes().filter(route => route.id !== id);
 writeStorage(SAVED_ROUTES_STORAGE_KEY,next);
 return next;
}
