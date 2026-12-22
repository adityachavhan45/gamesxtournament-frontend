import type { MetadataRoute } from "next";
import { seo } from "@/lib/api";
import { SITEMAP_FILES } from "@/lib/server/sitemapXml";

/** Private areas: never useful in search or AI answers. */
const PRIVATE = ["/admin", "/dashboard", "/profile"];

/**
 * Search and AI answer crawlers are welcome on every public page (SEO + AEO/GEO):
 * listed by name so a future blanket rule can't shut them out by accident.
 */
const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Bingbot",
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
  "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_AND_SEARCH_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: [`${seo.SITE_URL}/sitemap.xml`, ...SITEMAP_FILES.map((f) => `${seo.SITE_URL}/${f}`)],
    host: seo.SITE_URL,
  };
}
