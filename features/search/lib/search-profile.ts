import { resolveSearchProfile } from "@/features/settings/lib/search-budget";

export function getServerSearchProfile() {
  const envProfile = process.env.ROUTEFINDER_SEARCH_PROFILE;
  const profile = resolveSearchProfile(envProfile);
  const maxHubs = Number(process.env.ROUTEFINDER_MAX_HUBS);
  return {
    ...profile,
    maxHubs: Number.isInteger(maxHubs)
      ? Math.max(0, Math.min(profile.maxHubs, maxHubs))
      : profile.maxHubs,
    destinationFanout: profile.destinationFanout,
  };
}
