import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { HttpRequestError, readJsonBody, safeApiError } from "../lib/http/request";

function jsonRequest(body: string, contentType = "application/json") {
  return new Request("https://routefinder.test/api", {
    method: "POST",
    headers: { "content-type": contentType },
    body,
  });
}

describe("bounded JSON request parsing", () => {
  it("parses valid JSON", async () => {
    await expect(readJsonBody(jsonRequest('{"origin":"KTM"}'))).resolves.toEqual({ origin: "KTM" });
  });

  it("rejects non-JSON content types", async () => {
    await expect(readJsonBody(jsonRequest("origin=KTM", "application/x-www-form-urlencoded")))
      .rejects.toBeInstanceOf(HttpRequestError);
  });

  it("rejects malformed JSON", async () => {
    await expect(readJsonBody(jsonRequest("{broken"))).rejects.toThrow("valid JSON");
  });

  it("rejects bodies above the configured limit", async () => {
    await expect(readJsonBody(jsonRequest('{"value":"123456789"}'), 8)).rejects.toThrow("too large");
  });

  it("enforces the limit on streamed bodies without relying on Content-Length", async () => {
    let cancelled = false;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"value":"'));
        controller.enqueue(new TextEncoder().encode("this payload is too large"));
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request("https://routefinder.test/api", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      duplex: "half",
    } as RequestInit);

    await expect(readJsonBody(request, 12)).rejects.toThrow("too large");
    expect(cancelled).toBe(true);
  });

  it("rejects invalid UTF-8 instead of silently replacing bytes", async () => {
    const body = new Uint8Array([0x7b, 0x22, 0x78, 0x22, 0x3a, 0xff, 0x7d]);
    const request = new Request("https://routefinder.test/api", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
    await expect(readJsonBody(request)).rejects.toThrow("valid UTF-8");
  });

  it("rejects an invalid configured byte limit", async () => {
    await expect(readJsonBody(jsonRequest("{}"), -1)).rejects.toThrow("maxBytes");
  });
});


import { parseWithSchema, ApiRequestError, jsonResponse } from "../lib/http/api";
import { z } from "zod";
describe("shared bounded request utilities", () => {
 it("validates route-owned Zod schemas", () => {
  const schema=z.object({code:z.string().regex(/^[A-Z]{3}$/)});
  expect(parseWithSchema(schema,{code:"KTM"})).toEqual({code:"KTM"});
  expect(()=>parseWithSchema(schema,{code:"Kathmandu"})).toThrow(ApiRequestError);
 });
 it("adds defensive JSON response headers", () => {
  const response=jsonResponse({ok:true});
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
 });
});

describe("safe API error mapping", () => {
  it("keeps deliberate request status codes", () => {
    const mapped = safeApiError(new HttpRequestError("Too large", 413), "Fallback");
    expect(mapped).toEqual({ error: "Too large", status: 413 });
  });

  it("maps schema validation failures to 400", () => {
    const mapped = safeApiError(new ZodError([]), "Invalid request.");
    expect(mapped).toEqual({ error: "Invalid request.", status: 400 });
  });

  it("does not expose provider error details", () => {
    const mapped = safeApiError(
      Object.assign(new Error("secret provider payload"), { status: 401 }),
      "Provider unavailable",
    );
    expect(mapped).toEqual({ error: "Provider unavailable", status: 502 });
  });

  it("reports unexpected internal failures as 500 without leaking details", () => {
    const mapped = safeApiError(new Error("database password leaked here"), "Request failed.");
    expect(mapped).toEqual({ error: "Request failed.", status: 500 });
  });
});


import { parseWithSchema, ApiRequestError, jsonResponse } from "../lib/http/api";
import { z } from "zod";
describe("shared bounded request utilities", () => {
 it("validates route-owned Zod schemas without returning field internals", () => {
  const schema = z.object({ code: z.string().regex(/^[A-Z]{3}$/) });
  expect(parseWithSchema(schema, { code: "KTM" })).toEqual({ code: "KTM" });
  expect(() => parseWithSchema(schema, { code: "Kathmandu" })).toThrow(ApiRequestError);
 });
 it("adds defensive JSON response headers", () => {
  const response = jsonResponse({ ok: true });
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
 });
});
