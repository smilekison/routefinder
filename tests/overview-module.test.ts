import { describe, expect, it } from "vitest";
import { navigation } from "../features/shared/navigation";
import { overviewCapabilities, overviewTools } from "../features/overview/data/overview-content";

describe("overview feature module", () => {
  it("exposes four distinct product capabilities", () => {
    expect(overviewCapabilities).toHaveLength(4);
    expect(new Set(overviewCapabilities.map((item) => item.title)).size).toBe(4);
  });

  it("links every overview tool to an existing top-level navigation route", () => {
    const navigationPaths = new Set(navigation.map((item) => item.href));
    expect(overviewTools).toHaveLength(8);
    for (const tool of overviewTools) {
      expect(navigationPaths.has(tool.href)).toBe(true);
    }
  });

  it("keeps navigation routes unique", () => {
    const paths = navigation.map((item) => item.href);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
