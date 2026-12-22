/**
 * Synchronous, time-independent lookups for build-time metadata,
 * generateStaticParams, sitemap and robots. No fake delay.
 * Content is created at runtime via the admin panel, so nothing is known at build time;
 * a placeholder param satisfies generateStaticParams (cacheComponents needs ≥1).
 */
import type { PostType } from "../types";

/** Live domain. Override with NEXT_PUBLIC_SITE_URL (e.g. for a staging copy); no trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gamesxtournament.com").replace(/\/+$/, "");
export const SITE_NAME = "GamesX Tournaments";
/** Other names people search for: the domain spelling and short brand. Used in schema.org data and keywords. */
export const SITE_ALT_NAMES = ["GamesX Tournament", "gamesxtournament", "gamesxtournament.com", "GamesX"];
export const SITE_KEYWORDS = [
  ...SITE_ALT_NAMES,
  "esports tournaments",
  "online gaming tournaments India",
  "BGMI tournament",
  "Free Fire MAX tournament",
  "Valorant tournament",
  "COD Mobile tournament",
  "daily custom room tournaments",
  "skill-based esports tournaments",
];
export const PLACEHOLDER_PARAM = "_";

export function tournamentIds(): string[] {
  return [PLACEHOLDER_PARAM];
}

export function tournamentTitle(id: string): string | null {
  void id;
  return null;
}

export function postSlugs(type: PostType): string[] {
  void type;
  return [PLACEHOLDER_PARAM];
}

export function gameIds(): string[] {
  return [PLACEHOLDER_PARAM];
}

export function postIds(): string[] {
  return [PLACEHOLDER_PARAM];
}
