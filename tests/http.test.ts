import { describe, expect, it } from "vitest";
import { HttpRequestError, readJsonBody, safeApiError } from "../lib/http/request";
function jsonRequest(body: string, contentType = "application/json") {
 return new Request("https://routefinder.test/api", { method:"POST", headers:{"content-type":contentType}, body });
}
describe("bounded JSON request parsing", () => {
 it("parses valid JSON", async () => {
  await expect(readJsonBody(jsonRequest('{"origin":"KTM"}'))).resolves.toEqual({origin:"KTM"});
 });
 it("rejects non-JSON content types", async () => {
  await expect(readJsonBody(jsonRequest("origin=KTM","application/x-www-form-urlencoded"))).rejects.toBeInstanceOf(HttpRequestError);
 });
 it("rejects malformed JSON", async () => {
  await expect(readJsonBody(jsonRequest("{broken"))).rejects.toThrow("valid JSON");
 });
 it("rejects bodies above the configured limit", async () => {
  await expect(readJsonBody(jsonRequest('{"value":"123456789"}'),8)).rejects.toThrow("too large");
 });
});
describe("safe API error mapping", () => {
 it("keeps deliberate request status codes", () => {
  const mapped = safeApiError(new HttpRequestError("Too large",413),"Fallback");
  expect(mapped).toEqual({error:"Too large",status:413});
 });
 it("does not expose provider error details", () => {
  const mapped = safeApiError(Object.assign(new Error("secret provider payload"),{status:401}),"Provider unavailable");
  expect(mapped).toEqual({error:"Provider unavailable",status:502});
 });
});
