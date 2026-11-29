"use client";

import { useCallback, useEffect, useState } from "react";
import { formatAirportLabel } from "@/features/search/lib/airport-seed";

type AirportLabelRecord = { code: string; name: string; city: string; country: string };

export function useAirportLabels(codes: string[]) {
  const key = [...new Set(codes.map(code => code.trim().toUpperCase()).filter(code => /^[A-Z]{3}$/.test(code)))].slice(0, 50).sort().join(",");
  const [labels, setLabels] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch("/api/airports?mode=lookup&codes=" + encodeURIComponent(key), { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Airport identity lookup unavailable");
        return response.json();
      })
      .then(data => {
        const next: Record<string, string> = {};
        for (const airport of (data.airports ?? []) as AirportLabelRecord[]) {
          next[airport.code] = airport.city + " — " + airport.name + ", " + airport.country + " (" + airport.code + ")";
        }
        if (!controller.signal.aborted) setLabels(current => ({ ...current, ...next }));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [key]);

  return useCallback((code: string) => labels[code.trim().toUpperCase()] ?? formatAirportLabel(code), [labels]);
}
