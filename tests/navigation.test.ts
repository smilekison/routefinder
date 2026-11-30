import { describe, expect, it } from "vitest";
import { navigation, navigationGroups } from "../features/shared/navigation";
describe("application navigation contract", () => {
 it("uses unique hrefs and valid group assignments", () => {
  const hrefs = navigation.map(item => item.href);
  expect(new Set(hrefs).size).toBe(hrefs.length);
  expect(navigation.every(item => item.href.startsWith("/") && item.label.length > 0 && item.description.length > 0)).toBe(true);
  expect(navigation.every(item => item.group === "workspace" || item.group === "manage")).toBe(true);
 });
 it("keeps workspace and library groups in sync with the source list", () => {
  expect(navigationGroups.workspace.length + navigationGroups.manage.length).toBe(navigation.length);
  expect(navigationGroups.workspace.every(item => item.group === "workspace")).toBe(true);
  expect(navigationGroups.manage.every(item => item.group === "manage")).toBe(true);
 });
 it("registers each primary workspace page", () => {
  for (const href of ["/","/search","/directory","/itinerary","/calendar","/results","/compare","/checklist","/connections","/budget"]) {
   expect(navigation.some(item => item.href === href), href).toBe(true);
  }
 });
});
