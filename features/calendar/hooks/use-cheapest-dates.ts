"use client";
import { useCallback, useState } from "react";
import type { CheapestDatesRequest, FareDate } from "../types";
import { fetchCheapestDates } from "../lib/cheapest-dates-client";
import { isAirportCode } from "@/features/shared/utils/airports";
import { isValidDateInput } from "@/features/shared/utils/dates";
export function useCheapestDates() {
 const [dates,setDates] = useState<FareDate[]>([]);
 const [busy,setBusy] = useState(false);
 const [error,setError] = useState("");
 const [returnNotice,setReturnNotice] = useState("");
 const search = useCallback(async (request: CheapestDatesRequest) => {
  setError("");
  setReturnNotice("");
  if (!isAirportCode(request.origin) || !isAirportCode(request.destination) || request.origin === request.destination) { setError("Enter two different, valid three-letter airport codes."); return; }
  if (!isValidDateInput(request.start) || !isValidDateInput(request.end) || request.end < request.start) { setError("Choose a valid date range."); return; }
  const span = Math.floor((Date.parse(request.end + "T00:00:00Z") - Date.parse(request.start + "T00:00:00Z")) / 86400000) + 1;
  if (span > 31) { setError("Choose a window of 31 days or fewer."); return; }
  setBusy(true);
  try { const response = await fetchCheapestDates(request); setDates(response.dates ?? []); setReturnNotice(response.returnNotice ?? ""); }
  catch (cause) { setError(cause instanceof Error ? cause.message : "Calendar search failed."); }
  finally { setBusy(false); }
 }, []);
 return { dates, busy, error, returnNotice, search };
}
