/**
 * XML sitemaps for gamesxtournament.com, split by content type so Search Console reports each one separately:
 *   /sitemap.xml            → sitemap index (lists the files below)
 *   /page-sitemap.xml       → static pages
 *   /game-sitemap.xml       → game pages
 *   /tournament-sitemap.xml → tournament + leaderboard pages
 *   /blog-sitemap.xml       → blog posts
 *   /news-sitemap.xml       → news articles (Google News tags on the last 48 hours)
 * Built inside "use cache" helpers so the route handlers can be prerendered and revalidated.
 */
import { cacheLife, cacheTag } from "next/cache";
import { SITE_NAME, SITE_URL } from "../api/seo";
import { POST_DEFAULT_IMAGE } from "../images";
import { getSitemapData } from "./seoData";

export const SITEMAP_FILES = ["page-sitemap.xml", "game-sitemap.xml", "tournament-sitemap.xml", "blog-sitemap.xml", "news-sitemap.xml"] as const;

type ChangeFreq = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
interface UrlEntry {
  loc: string;
  lastmod?: string;
  changefreq?: ChangeFreq;
  priority?: number;
  images?: { loc: string; title?: string }[];
  news?: { title: string; publishedAt: string };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);
const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1);

function urlset(entries: UrlEntry[]) {
  const hasImages = entries.some((e) => e.images?.length);
  const hasNews = entries.some((e) => e.news);
  const ns = [
    'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    hasImages && 'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"',
    hasNews && 'xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"',
  ].filter(Boolean).join(" ");
  const body = entries
    .map((e) => {
      const parts = [`<loc>${esc(abs(e.loc))}</loc>`];
      if (e.lastmod) parts.push(`<lastmod>${esc(e.lastmod)}</lastmod>`);
      if (e.changefreq) parts.push(`<changefreq>${e.changefreq}</changefreq>`);
      if (e.priority !== undefined) parts.push(`<priority>${e.priority.toFixed(1)}</priority>`);
      if (e.news) {
        parts.push(
          `<news:news><news:publication><news:name>${esc(SITE_NAME)}</news:name><news:language>en</news:language></news:publication>` +
            `<news:publication_date>${esc(e.news.publishedAt)}</news:publication_date><news:title>${esc(e.news.title)}</news:title></news:news>`,
        );
      }
      for (const img of e.images ?? []) {
        parts.push(`<image:image><image:loc>${esc(abs(img.loc))}</image:loc></image:image>`);
      }
      return `<url>${parts.join("")}</url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${ns}>\n${body}\n</urlset>\n`;
}

const STATIC_PAGES: { path: string; changefreq: ChangeFreq; priority: number }[] = [
  { path: "/", changefreq: "daily", priority: 1 },
  { path: "/tournaments", changefreq: "hourly", priority: 0.9 },
  { path: "/games", changefreq: "daily", priority: 0.9 },
  { path: "/blog", changefreq: "daily", priority: 0.8 },
  { path: "/news", changefreq: "hourly", priority: 0.8 },
  { path: "/about", changefreq: "monthly", priority: 0.5 },
  { path: "/contact", changefreq: "monthly", priority: 0.5 },
  { path: "/fair-play", changefreq: "monthly", priority: 0.5 },
  { path: "/register", changefreq: "monthly", priority: 0.5 },
  { path: "/privacy", changefreq: "yearly", priority: 0.3 },
  { path: "/terms", changefreq: "yearly", priority: 0.3 },
  { path: "/refund-policy", changefreq: "yearly", priority: 0.3 },
];

export async function sitemapIndexXml() {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", "seo-sitemap");
  const { games, tournaments, posts } = await getSitemapData();
  const lastmod: Record<(typeof SITEMAP_FILES)[number], string | undefined> = {
    "page-sitemap.xml": undefined,
    "game-sitemap.xml": latest(games.map((g) => g.updatedAt)),
    "tournament-sitemap.xml": latest(tournaments.map((t) => t.updatedAt)),
    "blog-sitemap.xml": latest(posts.filter((p) => p.type === "blog").map((p) => p.updatedAt)),
    "news-sitemap.xml": latest(posts.filter((p) => p.type === "news").map((p) => p.updatedAt)),
  };
  const body = SITEMAP_FILES.map((f) => `<sitemap><loc>${esc(abs(`/${f}`))}</loc>${lastmod[f] ? `<lastmod>${lastmod[f]}</lastmod>` : ""}</sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

export async function pageSitemapXml() {
  "use cache";
  cacheLife("days");
  return urlset(STATIC_PAGES.map((p) => ({ loc: p.path, changefreq: p.changefreq, priority: p.priority })));
}

export async function gameSitemapXml() {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", "seo-sitemap");
  const { games } = await getSitemapData();
  return urlset(
    games.map((g) => ({
      loc: `/games/${g.slug}`,
      lastmod: g.updatedAt,
      changefreq: "daily",
      priority: 0.8,
      images: g.image ? [{ loc: g.image, title: g.name }] : undefined,
    })),
  );
}

export async function tournamentSitemapXml() {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", "seo-sitemap");
  const { tournaments } = await getSitemapData();
  return urlset(
    tournaments.flatMap((t): UrlEntry[] => {
      const open = t.status === "upcoming" || t.status === "live";
      return [
        {
          loc: `/tournaments/${t.slug}`,
          lastmod: t.updatedAt,
          changefreq: open ? "hourly" : "weekly",
          priority: open ? 0.9 : 0.6,
          images: t.image ? [{ loc: t.image, title: t.title }] : undefined,
        },
        { loc: `/leaderboard/${t.slug}`, lastmod: t.updatedAt, changefreq: open ? "hourly" : "monthly", priority: open ? 0.6 : 0.4 },
      ];
    }),
  );
}

export async function blogSitemapXml() {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", "seo-sitemap");
  const { posts } = await getSitemapData();
  return urlset(
    posts
      .filter((p) => p.type === "blog")
      .map((p) => ({
        loc: `/blog/${p.slug}`,
        lastmod: p.updatedAt,
        changefreq: "weekly",
        priority: 0.7,
        images: [{ loc: p.image || POST_DEFAULT_IMAGE.blog.src, title: p.title }],
      })),
  );
}

/** Every news article; the ones published in the last 48 hours also carry Google News tags (Google's limit). */
export async function newsSitemapXml() {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo", "seo-sitemap");
  const { posts } = await getSitemapData();
  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  return urlset(
    posts
      .filter((p) => p.type === "news")
      .map((p) => {
        const published = p.publishedAt ?? p.updatedAt;
        const fresh = !!p.title && new Date(published).getTime() >= cutoff;
        return {
          loc: `/news/${p.slug}`,
          lastmod: p.updatedAt,
          changefreq: fresh ? "hourly" : "weekly",
          priority: fresh ? 0.9 : 0.6,
          news: fresh ? { title: p.title as string, publishedAt: published } : undefined,
          images: [{ loc: p.image || POST_DEFAULT_IMAGE.news.src, title: p.title }],
        } satisfies UrlEntry;
      }),
  );
}

export function xmlResponse(xml: string) {
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "X-Robots-Tag": "noindex" } });
}
