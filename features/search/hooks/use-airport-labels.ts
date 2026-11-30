"use client";

import { useCallback, useMemo } from "react";
import { formatAirportLabel } from "@/features/search/lib/airport-seed";

/**
 * Airport identity resolution is intentionally local-first. The global
 * catalogue already contains the names needed for route cards, so do not
 * make network requests just to decorate an airport code.
 */
export function useAirportLabels(_codes: string[]) {
  const labels = useMemo(() => new Map<string, string>(), []);
  return useCallback((code: string) => {
    const normalised = code.trim().toUpperCase();
    return labels.get(normalised) ?? formatAirportLabel(normalised);
  }, [labels]);
}
