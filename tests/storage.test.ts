import { describe, expect, it, vi } from "vitest";
import { readStorage, writeStorage, removeStorage } from "../features/shared/utils/storage";

describe("shared browser storage utilities", () => {
 it("returns a fallback during server rendering", () => {
  expect(readStorage("missing", { enabled: false })).toEqual({ enabled: false });
  expect(writeStorage("x", 1)).toBe(false);
  expect(() => removeStorage("x")).not.toThrow();
 });
 it("serialises, reads and removes browser data", () => {
  const storage = new Map<string,string>();
  const localStorageMock = {
   getItem: (key:string) => storage.get(key) ?? null,
   setItem: (key:string,value:string) => { storage.set(key,value); },
   removeItem: (key:string) => { storage.delete(key); },
  };
  vi.stubGlobal("window", { localStorage: localStorageMock });
  expect(writeStorage("sample",{ trip:"Rome" })).toBe(true);
  expect(readStorage("sample",{})).toEqual({ trip:"Rome" });
  removeStorage("sample");
  expect(readStorage("sample",{ empty:true })).toEqual({ empty:true });
  vi.unstubAllGlobals();
 });
 it("handles unavailable and malformed local storage", () => {
  vi.stubGlobal("window",{localStorage:{getItem:()=>"{bad",setItem:()=>{throw new Error("blocked")},removeItem:()=>{throw new Error("blocked")}}});
  expect(readStorage("bad",[])).toEqual([]);
  expect(writeStorage("blocked",{})).toBe(false);
  expect(() => removeStorage("blocked")).not.toThrow();
  vi.unstubAllGlobals();
 });
});
