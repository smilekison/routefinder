import { ZodError } from "zod";

export class HttpRequestError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
    this.name = "HttpRequestError";
  }
}

/**
 * Read JSON without buffering an untrusted request body beyond the configured
 * byte limit. Content-Length is only an early-rejection hint; streamed bodies
 * are still counted because the header may be missing or inaccurate.
 */
export async function readJsonBody<T = unknown>(request: Request, maxBytes = 20_000): Promise<T> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new HttpRequestError("Content-Type must be application/json.", 415);
  }
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) {
    throw new RangeError("maxBytes must be a non-negative safe integer.");
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const declaredLength = Number(contentLength);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new HttpRequestError("Request body is too large.", 413);
    }
  }

  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  if (reader) {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          throw new HttpRequestError("Request body is too large.", 413);
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let raw: string;
  try {
    raw = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new HttpRequestError("Request body must contain valid UTF-8 JSON.", 400);
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new HttpRequestError("Request body must contain valid JSON.", 400);
  }
}

/**
 * Keep client validation errors distinct from provider failures and unexpected
 * server faults. Never return provider/internal exception messages to clients.
 */
export function safeApiError(error: unknown, fallback: string): { error: string; status: number } {
  if (error instanceof HttpRequestError) return { error: error.message, status: error.status };
  if (error instanceof ZodError) return { error: fallback, status: 400 };
  if (error && typeof error === "object" && "status" in error) {
    const status = Number((error as { status: unknown }).status);
    if (Number.isInteger(status) && status >= 400 && status < 600) {
      return { error: fallback, status: status === 429 ? 429 : 502 };
    }
  }
  return { error: fallback, status: 500 };
}
