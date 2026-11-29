import { describe, expect, it } from "vitest";
import { getPricePresentation } from "../features/results/lib/price-presentation";

describe("customer-facing fare quality labels", () => {
  it("labels provider fares separately from estimated journey add-ons", () => {
    expect(getPricePresentation({ dataQuality: "LIVE", baggageCost: 0, transferCost: 0, overnightCost: 0, selfTransfer: false, warnings: [] }).label).toBe("Provider fare");
    expect(getPricePresentation({ dataQuality: "LIVE", baggageCost: 35, transferCost: 0, overnightCost: 0, selfTransfer: false }).label).toBe("Provider fare + estimated costs");
  });

  it("never presents unverified estimates as confirmed live prices", () => {
    const result = getPricePresentation({ dataQuality: "ESTIMATE", baggageCost: 0, transferCost: 0, overnightCost: 0, selfTransfer: false, warnings: [] });
    expect(result.label).toBe("Estimated journey total");
    expect(result.detail).toContain("unverified");
  });

  it("clearly labels demo prices as illustrative and not bookable", () => {
    const result = getPricePresentation({ dataQuality: "DEMO", baggageCost: 10, transferCost: 0, overnightCost: 0, selfTransfer: false });
    expect(result.label).toBe("Illustrative demo total");
    expect(result.detail).toContain("not a live fare");
  });
});
