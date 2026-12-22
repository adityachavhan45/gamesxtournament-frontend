/**
 * Server-only data for search engines (metadata, structured data, sitemap).
 * Runs on the Next.js server and talks to the backend directly via BACKEND_URL.
 * Cached with "use cache": SEO changes made in the admin panel show up within a few minutes.
 * If the backend is unreachable these return null/empty, so pages still render with default tags.
 */
import { cacheLife, cacheTag } from "next/cache";
import type { Game, Post, PostType, Tournament } from "../types";

const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:5000").replace(/\/+$/, "");
const KEY_RE = /^[a-z0-9-]{1,80}$/;

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api${path}`, { signal: AbortSignal.timeout(5000), headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getGameForSeo(key: string): Promise<Game | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", `seo-game-${key}`);
  if (!KEY_RE.test(key)) return null;
  return (await getJson<{ game: Game }>(`/games/${encodeURIComponent(key)}`))?.game ?? null;
}

/** The tournament plus its game (for names, platform and the fallback image). */
export async function getTournamentForSeo(key: string): Promise<{ tournament: Tournament; game: Game | null } | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", `seo-tournament-${key}`);
  if (!KEY_RE.test(key)) return null;
  const t = (await getJson<{ tournament: Tournament }>(`/tournaments/${encodeURIComponent(key)}`))?.tournament;
  if (!t) return null;
  const game = (await getJson<{ game: Game }>(`/games/${encodeURIComponent(t.game)}`))?.game ?? null;
  return { tournament: t, game };
}

/** A published blog/news post (null when missing, unpublished or not yet live). */
export async function getPostForSeo(type: PostType, slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", `seo-post-${type}-${slug}`);
  if (!KEY_RE.test(slug)) return null;
  return (await getJson<{ post: Post }>(`/posts/${type}/${encodeURIComponent(slug)}`))?.post ?? null;
}

export interface SitemapEntry {
  slug: string;
  updatedAt: string;
  image?: string | null;
}

export interface SitemapData {
  games: (SitemapEntry & { name?: string })[];
  tournaments: (SitemapEntry & { title?: string; status?: string; startTime?: string })[];
  posts: (SitemapEntry & { type: PostType; title?: string; category?: string; publishedAt?: string })[];
}

/** Short cache: the news sitemap must pick up new articles quickly. */
export async function getSitemapData(): Promise<SitemapData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", "seo-sitemap");
  const data = await getJson<Partial<SitemapData>>("/seo/sitemap");
  return { games: data?.games ?? [], tournaments: data?.tournaments ?? [], posts: data?.posts ?? [] };
}
