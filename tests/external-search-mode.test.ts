import { afterEach, describe, expect, it, vi } from "vitest";
import { runSearch } from "../lib/search";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("free external-only search mode", () => {
  it("returns no invented fares when no live provider and demo fallback are disabled", async () => {
    vi.stubEnv("IGNAV_API_KEY", "");
    vi.stubEnv("AMADEUS_CLIENT_ID", "");
    vi.stubEnv("AMADEUS_CLIENT_SECRET", "");
    vi.stubEnv("ENABLE_DEMO_RESULTS", "false");

    const result = await runSearch({
      origins: ["KTM"],
      destination: "LHR",
      departureDate: "2027-02-15",
      tripType: "one_way",
      adults: 1,
      checkedBags: 0,
      allowSelfTransfer: false,
      allowGround: false,
      currency: "EUR"
    });

    expect(result.provider).toBe("external");
    expect(result.routes).toEqual([]);
    expect(result.meta).toMatchObject({ externalSearchOnly: true });
    expect(result.notice).toContain("no sample prices are shown");
  });
});
