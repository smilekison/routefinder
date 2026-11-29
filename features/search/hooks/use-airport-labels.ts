"use client";

import { useCallback, useEffect, useState } from "react";
import { formatAirportLabel } from "@/features/search/lib/airport-seed";

type AirportLabelRecord = { code: string; name: string; city: string; country: string };

export function useAirportLabels(codes: string[]) {
  const key = [...new Set(codes.map(code => code.trim().toUpperCase()).filter(code => /^[A-Z]{3}$/.test(code)))].slice(0, 200).sort().join(",");
  const [labels, setLabels] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!key) return;
    const unresolved = key.split(",").filter(code => !labels[code]);
    if (!unresolved.length) return;
    const controller = new AbortController();
    const codes = unresolved;
    const batches = Array.from({ length: Math.ceil(codes.length / 50) }, (_, index) => codes.slice(index * 50, (index + 1) * 50));
    Promise.allSettled(batches.map(async batch => {
      const response = await fetch("/api/airports?mode=lookup&codes=" + encodeURIComponent(batch.join(",")), { signal: controller.signal });
      if (!response.ok) throw new Error("Airport identity lookup unavailable");
      return response.json();
    })).then(results => {
      const next: Record<string, string> = {};
      for (const result of results) {
        if (result.status !== "fulfilled") continue;
        for (const airport of (result.value.airports ?? []) as AirportLabelRecord[]) {
          next[airport.code] = airport.city + " — " + airport.name + ", " + airport.country + " (" + airport.code + ")";
        }
      }
      if (!controller.signal.aborted) setLabels(current => ({ ...current, ...next }));
    }).catch(() => undefined);
    return () => controller.abort();
  }, [key, labels]);

  return useCallback((code: string) => labels[code.trim().toUpperCase()] ?? formatAirportLabel(code), [labels]);
}
