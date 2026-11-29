import { afterEach, describe, expect, it, vi } from "vitest";
import { getServerSearchProfile } from "@/features/search/lib/search-profile";
import { resolveSearchProfile } from "@/features/settings/lib/search-budget";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("quota-aware search profiles", () => {
  it("defaults to balanced connection discovery when no profile is configured", () => {
    vi.stubEnv("ROUTEFINDER_SEARCH_PROFILE", "");
    vi.stubEnv("ROUTEFINDER_MAX_HUBS", "");
    expect(getServerSearchProfile()).toMatchObject({
      id: "balanced",
      maxHubs: 3,
      destinationFanout: 2,
      discoverConnections: true,
      discoverMultiHop: false,
    });
  });

  it("keeps the profile hub limit when no hard cap is configured", () => {
    vi.stubEnv("ROUTEFINDER_SEARCH_PROFILE", "balanced");
    vi.stubEnv("ROUTEFINDER_MAX_HUBS", "");
    expect(getServerSearchProfile().maxHubs).toBe(3);
  });

  it("allows an explicit zero hard cap to disable hub discovery", () => {
    vi.stubEnv("ROUTEFINDER_SEARCH_PROFILE", "discovery");
    vi.stubEnv("ROUTEFINDER_MAX_HUBS", "0");
    expect(getServerSearchProfile().maxHubs).toBe(0);
  });

  it("never lets a hard cap exceed the selected profile", () => {
    vi.stubEnv("ROUTEFINDER_SEARCH_PROFILE", "balanced");
    vi.stubEnv("ROUTEFINDER_MAX_HUBS", "20");
    expect(getServerSearchProfile().maxHubs).toBe(3);
  });

  it("falls back to balanced discovery for an unknown profile", () => {
    expect(resolveSearchProfile("unexpected").id).toBe("balanced");
  });

  it("uses profile-specific destination fan-out limits", () => {
    vi.stubEnv("ROUTEFINDER_SEARCH_PROFILE", "economy");
    expect(getServerSearchProfile().destinationFanout).toBe(1);
    vi.stubEnv("ROUTEFINDER_SEARCH_PROFILE", "balanced");
    expect(getServerSearchProfile().destinationFanout).toBe(2);
    vi.stubEnv("ROUTEFINDER_SEARCH_PROFILE", "discovery");
    expect(getServerSearchProfile().destinationFanout).toBe(8);
  });
});
