import { resolveSearchProfile } from "@/features/settings/lib/search-budget";

export function getServerSearchProfile() {
  const envProfile = process.env.ROUTEFINDER_SEARCH_PROFILE;
  const profile = resolveSearchProfile(envProfile);
  const maxHubsValue = process.env.ROUTEFINDER_MAX_HUBS;
  const parsedHubs = maxHubsValue === undefined || maxHubsValue === ""
    ? profile.maxHubs
    : Number(maxHubsValue);
  const maxHubs = Number.isInteger(parsedHubs)
    ? Math.max(0, Math.min(profile.maxHubs, parsedHubs))
    : profile.maxHubs;

  return {
    ...profile,
    maxHubs,
    destinationFanout: profile.destinationFanout,
  };
}
