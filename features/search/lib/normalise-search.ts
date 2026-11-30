import type { SearchRequest } from "@/lib/types";
import { parseAirportCodes, normaliseAirportCode } from "../../shared/utils/airports";
export function normaliseSearchRequest(input: SearchRequest): SearchRequest {
 const multiCityLegs = input.multiCityLegs?.map(leg => ({
  origin: normaliseAirportCode(leg.origin),
  destination: normaliseAirportCode(leg.destination),
  departureDate: leg.departureDate
 }));
 return {
  ...input,
  origins: parseAirportCodes(input.origins.join(",")),
  destination: normaliseAirportCode(input.destination),
  destinationAirports: input.destinationAirports?.map(normaliseAirportCode),
  multiCityLegs,
  airlinesInclude: (input.airlinesInclude ?? []).map(x => x.trim().toUpperCase()).filter(Boolean),
  airlinesExclude: (input.airlinesExclude ?? []).map(x => x.trim().toUpperCase()).filter(Boolean)
 };
}
