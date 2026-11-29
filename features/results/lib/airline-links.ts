import type { RouteOption } from "@/lib/types";
import { AIRLINE_DIRECTORY, getAirline, type Airline } from "@/features/directory/lib/airline-directory";

export type OfficialAirlineLink = Pick<Airline, "iata" | "name" | "website">;

/** Resolve segment carrier identifiers to official airline homepages, never to guessed deep links. */
export function getOfficialAirlineLinks(route: Pick<RouteOption, "segments">): OfficialAirlineLink[] {
  const resolved = new Map<string, OfficialAirlineLink>();
  for (const segment of route.segments) {
    const carrier = segment.carrier.trim();
    const byCode = getAirline(carrier);
    const byName = AIRLINE_DIRECTORY.find(airline => airline.name.toLocaleLowerCase() === carrier.toLocaleLowerCase());
    const airline = byCode ?? byName;
    if (airline) resolved.set(airline.iata, { iata: airline.iata, name: airline.name, website: airline.website });
  }
  return [...resolved.values()];
}
