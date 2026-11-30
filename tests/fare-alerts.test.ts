import { describe, expect, it } from "vitest";
import { evaluateFareAlert } from "../features/alerts/lib/evaluate-fare-alert";

describe("live fare target evaluation", () => {
  it("detects a target reached using one-way fares", () => {
    const result = evaluateFareAlert([
      { departure_date: "2027-01-02", one_way_price: { amount: 350, currency: "EUR" } },
      { departure_date: "2027-01-03", one_way_price: { amount: 390, currency: "EUR" } }
    ], 375, "EUR", "2026-11-30T10:00:00.000Z");
    expect(result.status).toBe("TARGET_REACHED");
    expect(result.lowestPrice).toBe(350);
    expect(result.departureDate).toBe("2027-01-02");
    expect(result.faresChecked).toBe(2);
  });

  it("uses the legacy one-way price field when needed", () => {
    const result = evaluateFareAlert([
      { departure_date: "2027-01-02", price: { amount: 420, currency: "EUR" } }
    ], 400, "EUR");
    expect(result.status).toBe("ABOVE_TARGET");
    expect(result.lowestPrice).toBe(420);
  });

  it("never compares prices across different currencies", () => {
    const result = evaluateFareAlert([
      { departure_date: "2027-01-02", one_way_price: { amount: 300, currency: "USD" } }
    ], 400, "EUR");
    expect(result.status).toBe("CURRENCY_MISMATCH");
    expect(result.lowestCurrency).toBe("USD");
  });

  it("reports when the provider returns no usable fares", () => {
    const result = evaluateFareAlert([
      { departure_date: "2027-01-02", one_way_price: { amount: -1, currency: "EUR" } },
      { departure_date: "bad-date", one_way_price: { amount: 200, currency: "EUR" } }
    ], 400, "EUR");
    expect(result.status).toBe("NO_FARES");
    expect(result.faresChecked).toBe(0);
  });

  it("ignores return prices because the target is explicitly one-way", () => {
    const result = evaluateFareAlert([
      { departure_date: "2027-01-02", return_price: { amount: 250, currency: "EUR" } }
    ], 400, "EUR");
    expect(result.status).toBe("NO_FARES");
  });
});
