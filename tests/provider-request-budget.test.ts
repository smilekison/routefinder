import { afterEach, describe, expect, it, vi } from "vitest";
import { createProviderRequestBudget, reserveAvailableOrigins } from "../lib/engine/provider-request-budget";

afterEach(() => vi.unstubAllEnvs());

describe("per-search provider request budget", () => {
  it("uses profile defaults and reserves requests atomically", () => {
    const budget = createProviderRequestBudget("balanced");
    expect(budget.limit).toBe(32);
    expect(budget.tryReserve(3)).toBe(true);
    expect(budget.used).toBe(3);
    expect(budget.remaining).toBe(29);
  });

  it("rejects reservations that exceed the remaining budget without consuming it", () => {
    const budget = createProviderRequestBudget("economy");
    expect(budget.limit).toBe(8);
    expect(budget.tryReserve(7)).toBe(true);
    expect(budget.tryReserve(2)).toBe(false);
    expect(budget.used).toBe(7);
    expect(budget.remaining).toBe(1);
  });

  it("searches as many origins as the remaining budget permits", () => {
    const budget = createProviderRequestBudget("economy");
    expect(budget.tryReserve(6)).toBe(true);
    expect(reserveAvailableOrigins(budget, ["KTM", "PKR", "BWA"])).toEqual({
      selected: ["KTM", "PKR"],
      skipped: ["BWA"]
    });
    expect(budget.used).toBe(8);
  });

  it("returns all origins as skipped when no budget remains", () => {
    const budget = createProviderRequestBudget("economy");
    expect(budget.tryReserve(8)).toBe(true);
    expect(reserveAvailableOrigins(budget, ["KTM"])).toEqual({
      selected: [],
      skipped: ["KTM"]
    });
  });

  it("supports a bounded server override", () => {
    vi.stubEnv("ROUTEFINDER_MAX_PROVIDER_CALLS", "55");
    expect(createProviderRequestBudget("economy").limit).toBe(55);
    vi.stubEnv("ROUTEFINDER_MAX_PROVIDER_CALLS", "999");
    expect(createProviderRequestBudget("discovery").limit).toBe(200);
  });

  it("ignores invalid override values", () => {
    vi.stubEnv("ROUTEFINDER_MAX_PROVIDER_CALLS", "0");
    expect(createProviderRequestBudget("discovery").limit).toBe(100);
  });
});
