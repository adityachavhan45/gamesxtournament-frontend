/**
 * First data for public pages, fetched on the Next.js server and sent inside the page, so lists show
 * at once instead of waiting for the browser's own /api requests. The browser still asks the API right
 * after (hooks/useApi), so anything newer replaces it within moments.
 * Same backend and same responses as the browser gets; nothing here is used for SEO tags or structured data.
 */
import { cacheLife } from "next/cache";

const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:5000").replace(/\/+$/, "");
/** Skip very large responses (e.g. hundreds of tournaments): the browser loads those itself, as before. */
const MAX_CHARS = 200_000;

/** [API path from lib/api/cacheKeys, response field the lib/api function returns (null = whole body)]. */
export type SeedSpec = readonly [path: string, field: string | null];

async function fetchOne(path: string, field: string | null): Promise<unknown> {
  try {
    const res = await fetch(`${BACKEND_URL}/api${path}`, { signal: AbortSignal.timeout(4000), headers: { Accept: "application/json" } });
    if (!res.ok) return undefined;
    const text = await res.text();
    if (text.length > MAX_CHARS) return undefined;
    const body = JSON.parse(text) as Record<string, unknown> | null;
    if (!body) return undefined;
    return field === null ? body : body[field];
  } catch {
    return undefined;
  }
}

/** Cached for a minute and refreshed in the background, so visitors never wait for the backend here. */
export async function getApiSeed(specs: readonly SeedSpec[]): Promise<Record<string, unknown>> {
  "use cache";
  cacheLife("minutes");
  const values = await Promise.all(specs.map(([path, field]) => fetchOne(path, field)));
  const seed: Record<string, unknown> = {};
  specs.forEach(([path], i) => {
    // Missing/failed data is left out: the component then loads it in the browser exactly as before.
    if (values[i] !== undefined && values[i] !== null) seed[path] = values[i];
  });
  return seed;
}
