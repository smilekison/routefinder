import type {RouteOption} from "../types";
export type TicketTypeFilter = "all" | "single" | "separate" | "two" | "three_plus";
export type ResultFilters = {
  maxPrice?: number;
  maxDurationHours?: number;
  risks?: string[];
  airlines?: string[];
  includeSelfTransfers: boolean;
  ticketType?: TicketTypeFilter;
};
export function filterRoutes(routes: RouteOption[], filters: ResultFilters) {
  return routes.filter(route => {
    if (filters.maxPrice !== undefined && route.totalCost > filters.maxPrice) return false;
    if (filters.maxDurationHours !== undefined && route.durationMinutes > filters.maxDurationHours * 60) return false;
    if (!filters.includeSelfTransfers && route.selfTransfer) return false;
    if (filters.risks?.length && !filters.risks.includes(route.risk)) return false;
    if (filters.airlines?.length && !route.segments.some(segment => filters.airlines?.includes(segment.carrier))) return false;
    const ticketCount = route.selfTransfer ? route.ticketGroups?.length ?? 0 : 1;
    switch (filters.ticketType ?? "all") {
      case "single": if (route.selfTransfer) return false; break;
      case "separate": if (!route.selfTransfer) return false; break;
      case "two": if (!route.selfTransfer || ticketCount !== 2) return false; break;
      case "three_plus": if (!route.selfTransfer || ticketCount < 3) return false; break;
    }
    return true;
  });
}
