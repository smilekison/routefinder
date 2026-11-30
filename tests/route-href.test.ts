import { describe, expect, it } from "vitest";
import { buildSearchHref } from "../features/shared/lib/route-href";

describe("buildSearchHref", () => {
  it("returns the canonical route without optional filters", () => {
    expect(buildSearchHref()).toBe("/search");
  });

  it("normalises airport codes and encodes query values", () => {
    expect(buildSearchHref({
      origin: " ktm ",
      destination: "plq",
      departureDate: "2027-02-01",
    })).toBe("/search?origin=KTM&destination=PLQ&departureDate=2027-02-01");
  });

  it("omits blank values", () => {
    expect(buildSearchHref({ origin: " ", destination: "" })).toBe("/search");
  });
});
