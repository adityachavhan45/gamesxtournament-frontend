/** Builds /llms.txt (llmstxt.org format) from the site's own facts and its live games, tournaments and posts. */
import { cacheLife, cacheTag } from "next/cache";
import { SITE_NAME, SITE_URL } from "../api/seo";
import { FAQ } from "@/components/home/Faq";
import { STEPS } from "@/components/home/HowItWorks";
import { getSitemapData } from "./seoData";

const titleCase = (slug: string) => slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export async function llmsTxt() {
  "use cache";
  cacheLife("hours");
  cacheTag("seo", "seo-sitemap");
  const { games, tournaments, posts } = await getSitemapData();
  const open = tournaments.filter((t) => t.status === "upcoming" || t.status === "live").slice(0, 20);
  const link = (name: string, path: string, note?: string) => `- [${name}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;

  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} (gamesxtournament.com) is an Indian esports platform that runs daily skill-based custom-room tournaments for mobile and PC games. Players aged 18+ in India register a team, get the room ID and password 15 minutes before the start, play the match, and see results on a public leaderboard. Entry fee, points system and prize split are fixed and shown before registration. There is no betting or wagering.`,
    "",
    "## How it works",
    ...STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`),
    "",
    "## Frequently asked questions",
    ...FAQ.flatMap((q) => [`### ${q.title}`, q.answer, ""]),
    "## Main pages",
    link("Tournaments", "/tournaments", "upcoming, live and completed tournaments, filterable by game, team size and entry fee"),
    link("Games", "/games", "every game with tournaments, with modes and maps"),
    link("News", "/news", "announcements, schedules, results and rule changes"),
    link("Blog", "/blog", "guides and tips for tournament players"),
    link("About", "/about"),
    link("Contact", "/contact", "support for payments, refunds, disputes and accounts"),
    "",
    "## Policies",
    link("Fair Play Policy", "/fair-play", "anti-cheat, device and team rules, disputes and bans"),
    link("Terms & Conditions", "/terms", "eligibility (18+, India), skill-only tournaments, prizes and TDS"),
    link("Refund Policy", "/refund-policy", "full refund of entry fees when a tournament is cancelled"),
    link("Privacy Policy", "/privacy"),
    ...(games.length ? ["", "## Games", ...games.map((g) => link(g.name ?? titleCase(g.slug), `/games/${g.slug}`))] : []),
    ...(open.length ? ["", "## Open tournaments", ...open.map((t) => link(t.title ?? titleCase(t.slug), `/tournaments/${t.slug}`, t.startTime ? `starts ${t.startTime}` : undefined))] : []),
    ...(posts.length ? ["", "## Latest articles", ...posts.slice(0, 20).map((p) => link(p.title ?? titleCase(p.slug), `/${p.type}/${p.slug}`))] : []),
    "",
    "## Optional",
    link("Sitemap", "/sitemap.xml"),
    "",
  ].join("\n");
}
