import { describe, expect, it } from "vitest";
import { ApiRequestError, apiErrorResponse, parseWithSchema, readJson, jsonResponse } from "../lib/http/api";
import { z } from "zod";

const makeRequest = (body: string, contentType = "application/json") =>
  new Request("https://routefinder.test/api", { method: "POST", headers: { "content-type": contentType }, body });

describe("shared API request boundary", () => {
  it("reads valid JSON with the declared content type", async () => {
    await expect(readJson(makeRequest('{"origin":"KTM"}'))).resolves.toEqual({ origin: "KTM" });
  });
  it("rejects unsupported content types", async () => {
    await expect(readJson(makeRequest("x=1", "text/plain"))).rejects.toMatchObject({ status: 415 });
  });
  it("rejects malformed JSON", async () => {
    await expect(readJson(makeRequest("{bad"))).rejects.toThrow("valid JSON");
  });
  it("rejects an oversized declared body", async () => {
    await expect(readJson(makeRequest('{"message":"long payload"}'), 5)).rejects.toMatchObject({ status: 413 });
  });
  it("counts streamed body bytes even when Content-Length is absent", async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('{"value":"'));
        controller.enqueue(new TextEncoder().encode("longer-than-limit"));
      },
    });
    const request = new Request("https://routefinder.test/api", {
      method: "POST", headers: { "content-type": "application/json" }, body, duplex: "half",
    } as RequestInit);
    await expect(readJson(request, 12)).rejects.toMatchObject({ status: 413 });
  });
  it("rejects invalid UTF-8 byte sequences", async () => {
    const request = new Request("https://routefinder.test/api", {
      method: "POST", headers: { "content-type": "application/json" },
      body: new Uint8Array([0x7b,0x22,0x78,0x22,0x3a,0xff,0x7d]),
    });
    await expect(readJson(request)).rejects.toThrow("valid UTF-8");
  });
  it("validates input using a feature-owned schema", () => {
    const schema = z.object({ airport: z.string().regex(/^[A-Z]{3}$/) });
    expect(parseWithSchema(schema, { airport: "KTM" })).toEqual({ airport: "KTM" });
    expect(() => parseWithSchema(schema, { airport: "kathmandu" })).toThrow(ApiRequestError);
  });
  it("returns consistent JSON headers", async () => {
    const response = jsonResponse({ ok: true });
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    await expect(response.json()).resolves.toEqual({ ok: true });
  });
  it("does not leak internal exception messages", () => {
    expect(apiErrorResponse(new Error("private database details"), "Service unavailable"))
      .toEqual({ error: "Service unavailable", status: 500 });
  });
});
