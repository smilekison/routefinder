import type { RouteOption } from "@/lib/types";
import { MAX_SAVED_ROUTES, SAVED_ROUTES_STORAGE_KEY } from "@/features/shared/constants";
import { readStorage, writeStorage } from "@/features/shared/utils/storage";
export function getSavedRoutes(): RouteOption[] { return readStorage<RouteOption[]>(SAVED_ROUTES_STORAGE_KEY, []); }
export function saveRoute(route: RouteOption): RouteOption[] {
 const current = getSavedRoutes(); const next = [route, ...current.filter(item => item.id !== route.id)].slice(0, MAX_SAVED_ROUTES); writeStorage(SAVED_ROUTES_STORAGE_KEY, next); return next;
}
export function removeSavedRoute(id: string): RouteOption[] {
 const next = getSavedRoutes().filter(route => route.id !== id); writeStorage(SAVED_ROUTES_STORAGE_KEY, next); return next;
}
