export class HttpRequestError extends Error {
 constructor(message: string, readonly status = 400) { super(message); this.name = "HttpRequestError"; }
}
export async function readJsonBody<T = unknown>(request: Request, maxBytes = 20_000): Promise<T> {
 const contentType = request.headers.get("content-type") ?? "";
 if (!contentType.toLowerCase().includes("application/json")) throw new HttpRequestError("Content-Type must be application/json.",415);
 const declaredLength = Number(request.headers.get("content-length") ?? 0);
 if (declaredLength > maxBytes) throw new HttpRequestError("Request body is too large.",413);
 const raw = await request.text();
 if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new HttpRequestError("Request body is too large.",413);
 try { return JSON.parse(raw) as T; }
 catch { throw new HttpRequestError("Request body must contain valid JSON.",400); }
}
export function safeApiError(error: unknown, fallback: string): { error: string; status: number } {
 if (error instanceof HttpRequestError) return { error: error.message, status: error.status };
 if (error && typeof error === "object" && "status" in error) {
  const status = Number((error as {status: unknown}).status);
  if (Number.isInteger(status) && status >= 400 && status < 600) return { error: fallback, status: status === 429 ? 429 : 502 };
 }
 return { error: fallback, status: 400 };
}
