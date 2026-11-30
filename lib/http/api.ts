import { z } from "zod";

/**
 * Shared public API contract helpers. Route handlers should own their schemas,
 * but use this module for consistent bounded JSON parsing and error mapping.
 */
export class ApiRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export async function readJson<T = unknown>(request: Request, maxBytes = 20_000): Promise<T> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new ApiRequestError("Content-Type must be application/json.", 415);
  }
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new ApiRequestError("Request body is too large.", 413);
    }
  }
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader) {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel().catch(() => undefined);
          throw new ApiRequestError("Request body is too large.", 413);
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let raw: string;
  try {
    raw = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new ApiRequestError("Request body must contain valid UTF-8 JSON.", 400);
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new ApiRequestError("Request body must contain valid JSON.", 400);
  }
}

export function parseWithSchema<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ApiRequestError("Request validation failed.", 400);
  }
  return result.data;
}

export function apiErrorResponse(error: unknown, fallback = "The request could not be completed.") {
  if (error instanceof ApiRequestError) {
    return { error: error.message, status: error.status };
  }
  if (error instanceof z.ZodError) {
    return { error: fallback, status: 400 };
  }
  return { error: fallback, status: 500 };
}

export function jsonResponse<T>(data: T, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return new Response(JSON.stringify(data), { ...init, headers });
}
