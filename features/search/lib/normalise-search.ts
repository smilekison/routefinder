import type { SearchRequest } from "@/lib/types";
import { parseAirportCodes, normaliseAirportCode } from "@/features/shared/utils/airports";
export function normaliseSearchRequest(input: SearchRequest): SearchRequest {
 return { ...input, origins: parseAirportCodes(input.origins.join(",")), destination: normaliseAirportCode(input.destination), airlinesInclude: (input.airlinesInclude ?? []).map(x => x.trim().toUpperCase()).filter(Boolean), airlinesExclude: (input.airlinesExclude ?? []).map(x => x.trim().toUpperCase()).filter(Boolean) };
}
