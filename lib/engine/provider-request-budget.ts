import type { SearchProfile } from "@/features/settings/lib/search-budget";

const DEFAULT_PROVIDER_REQUEST_BUDGET: Record<SearchProfile, number> = {
  economy: 8,
  balanced: 32,
  discovery: 100
};

export type ProviderRequestBudget = {
  limit: number;
  used: number;
  remaining: number;
  tryReserve: (count?: number) => boolean;
};

/** A per-search, synchronous budget shared by all provider work spawned by one request. */
export function createProviderRequestBudget(profile: SearchProfile): ProviderRequestBudget {
  const configured = Number(process.env.ROUTEFINDER_MAX_PROVIDER_CALLS);
  const limit = Number.isInteger(configured) && configured >= 1
    ? Math.min(200, configured)
    : DEFAULT_PROVIDER_REQUEST_BUDGET[profile];
  let used = 0;
  return {
    limit,
    get used() { return used; },
    get remaining() { return Math.max(0, limit - used); },
    tryReserve(count = 1) {
      if (!Number.isInteger(count) || count < 1 || used + count > limit) return false;
      used += count;
      return true;
    }
  };
}

export function reserveAvailableOrigins(
  budget: ProviderRequestBudget,
  origins: string[]
): { selected: string[]; skipped: string[] } {
  const count = Math.min(origins.length, budget.remaining);
  const selected = origins.slice(0, count);
  if (selected.length && !budget.tryReserve(selected.length)) {
    return { selected: [], skipped: origins };
  }
  return { selected, skipped: origins.slice(count) };
}
