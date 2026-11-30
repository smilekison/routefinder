import { describe, expect, it } from "vitest";
import { navigation, navigationGroups } from "../features/shared/navigation";
import { navigationIcons } from "../features/shared/components/navigation-icons";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
const root = resolve(process.cwd());
describe("application route and navigation contract", () => {
 it("uses unique absolute hrefs and valid navigation groups", () => {
  const hrefs=navigation.map(item=>item.href);
  expect(new Set(hrefs).size).toBe(hrefs.length);
  expect(navigation.every(item=>item.href.startsWith("/")&&item.label.length>0&&item.description.length>0)).toBe(true);
  expect(navigation.every(item=>item.group==="workspace"||item.group==="manage")).toBe(true);
 });
 it("keeps the workspace and library groups in sync", () => {
  expect(navigationGroups.workspace.length+navigationGroups.manage.length).toBe(navigation.length);
  expect(navigationGroups.workspace.every(item=>item.group==="workspace")).toBe(true);
  expect(navigationGroups.manage.every(item=>item.group==="manage")).toBe(true);
 });
 it("registers an App Router page for every navigation item", () => {
  for(const href of navigation.map(item=>item.href)){
   const path=href==="/"?"app/page.tsx":`app/${href.slice(1)}/page.tsx`;
   expect(existsSync(resolve(root,path)),path).toBe(true);
  }
 });
 it("provides an icon for every navigation item", () => {
  for(const item of navigation) expect(Boolean(navigationIcons[item.icon]),item.icon).toBe(true);
 });
 it("keeps the home route as a thin feature composition", () => {
  const page=readFileSync(resolve(root,"app/page.tsx"),"utf8");
  expect(page).toContain("OverviewHero");
  expect(page).toContain("OverviewToolkit");
  expect(page).not.toContain("useState");
  expect(page).not.toContain("fetch(");
 });
});
