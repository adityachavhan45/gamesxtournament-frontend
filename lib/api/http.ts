import { ApiError } from "./db";

/**
 * Calls the Express backend through the same-origin /api proxy (next.config.ts rewrites).
 * Admin routes are authorised by the httpOnly admin cookie, which the browser sends automatically.
 */
export async function api<T>(path: string, init: Omit<RequestInit, "body"> & { json?: unknown } = {}): Promise<T> {
  // Identical GETs running at the same time (e.g. two components asking for the same list) share one request.
  const shareable = init.json === undefined && (!init.method || init.method.toUpperCase() === "GET") && !init.signal && !init.headers;
  if (!shareable) return send<T>(path, init);
  const running = inflightGets.get(path);
  if (running) return running as Promise<T>;
  const request = send<T>(path, init);
  inflightGets.set(path, request);
  const clear = () => {
    if (inflightGets.get(path) === request) inflightGets.delete(path);
  };
  request.then(clear, clear);
  return request;
}

const inflightGets = new Map<string, Promise<unknown>>();

async function send<T>(path: string, init: Omit<RequestInit, "body"> & { json?: unknown }): Promise<T> {
  const { json, headers, ...rest } = init;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...rest,
      credentials: "same-origin",
      cache: "no-store",
      headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: json !== undefined ? JSON.stringify(json) : undefined,
    });
  } catch {
    throw new ApiError("Can't reach the server. Please try again.", 0);
  }
  const body = (await res.json().catch(() => null)) as ({ error?: string } & T) | null;
  if (!res.ok) {
    const fallback = res.status >= 500 ? "Server error. Is the backend running?" : res.status === 413 ? "That's too much data. Use fewer or smaller images." : "Request failed.";
    throw new ApiError(body?.error ?? fallback, res.status);
  }
  return body as T;
}

/** Turns a 404 into `null` (for "get by id" calls). */
export async function orNull<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Builds "?a=1&b=2" from defined values. */
export function query(params: Record<string, string | number | boolean | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const seg = (id: string) => encodeURIComponent(id);
