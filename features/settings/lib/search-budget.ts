export type SearchProfile = "economy" | "balanced" | "discovery";

export type SearchProfileConfig = {
  id: SearchProfile;
  label: string;
  maxHubs: number;
  destinationFanout: number;
  discoverConnections: boolean;
  discoverMultiHop: boolean;
  description: string;
  estimatedRequestRange: string;
};

export const SEARCH_PROFILES: SearchProfileConfig[] = [
  {
    id: "economy",
    label: "Quota saver",
    maxHubs: 0,
    destinationFanout: 1,
    discoverConnections: false,
    discoverMultiHop: false,
    description: "Direct provider search only. Best for developing screens and validating basic search.",
    estimatedRequestRange: "About 1 request per origin (provider dependent)",
  },
  {
    id: "balanced",
    label: "Balanced",
    maxHubs: 3,
    destinationFanout: 2,
    discoverConnections: true,
    discoverMultiHop: false,
    description: "Small set of connection hubs with capped country-airport fan-out.",
    estimatedRequestRange: "Up to 32 provider calls per search · direct fares plus capped hub discovery",
  },
  {
    id: "discovery",
    label: "Full discovery",
    maxHubs: 30,
    destinationFanout: 8,
    discoverConnections: true,
    discoverMultiHop: true,
    description: "Wider search with bounded multi-hop exploration. Uses the most provider requests.",
    estimatedRequestRange: "Up to 100 provider calls per search · widest bounded discovery",
  },
];

export function resolveSearchProfile(value: unknown): SearchProfileConfig {
  const requested = typeof value === "string" ? value : "balanced";
  return SEARCH_PROFILES.find((profile) => profile.id === requested) ?? SEARCH_PROFILES[1];
}
