/**
 * Server-rendered text + ItemList schema under the client-loaded listings (tournaments, games, blog, news),
 * so crawlers that don't run JavaScript (most AI answer bots) still get the facts and the item links.
 * Facts here mirror the FAQ, How it works and policy pages; keep them in sync.
 */
import Link from "next/link";
import { SITE_URL } from "@/lib/api/seo";
import { getSitemapData } from "@/lib/server/seoData";
import { JsonLd } from "./JsonLd";

type Kind = "tournaments" | "games" | "blog" | "news";

const linkCls = "text-fg underline underline-offset-4 hover:text-primary";
const titleCase = (slug: string) => slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

async function items(kind: Kind) {
  const { games, tournaments, posts } = await getSitemapData();
  if (kind === "games") return games.map((g) => ({ name: g.name ?? titleCase(g.slug), path: `/games/${g.slug}` }));
  if (kind === "tournaments")
    return tournaments.filter((t) => t.status === "upcoming" || t.status === "live").map((t) => ({ name: t.title ?? titleCase(t.slug), path: `/tournaments/${t.slug}` }));
  return posts.filter((p) => p.type === kind).map((p) => ({ name: p.title ?? titleCase(p.slug), path: `/${p.type}/${p.slug}` }));
}

const COPY: Record<Kind, { heading: string; body: React.ReactNode; listName: string }> = {
  tournaments: {
    heading: "How GamesX tournaments work",
    listName: "Open esports tournaments",
    body: (
      <>
        <p>Every tournament on GamesX Tournaments is a custom-room lobby for one game. Before you register, the tournament page shows the entry fee, prize pool and prize split, team size, map, start time in IST and the points system.</p>
        <p>Register your team with your in-game IDs. The room ID and password appear on the tournament page and in your dashboard 15 minutes before the start, and only registered teams can see them. After the match the leaderboard is published, and prizes are credited within 48 hours of results after fair-play checks.</p>
        <p>
          If a tournament is cancelled, the entry fee is refunded in full. Players must be 18 or older and live in India. Read the <Link href="/fair-play" className={linkCls}>Fair Play Policy</Link> and <Link href="/refund-policy" className={linkCls}>Refund Policy</Link> before you join.
        </p>
      </>
    ),
  },
  games: {
    heading: "Choosing a game",
    listName: "Games with tournaments on GamesX Tournaments",
    body: (
      <p>Each game page shows the platform (mobile or PC), the team sizes we run (solo, duo or squad), the maps and modes, and every upcoming lobby for that game. Pick the game you play, then open a tournament to see its entry fee and prize split.</p>
    ),
  },
  blog: {
    heading: "About the GamesX Tournaments blog",
    listName: "GamesX Tournaments blog posts",
    body: (
      <p>
        The blog is where the GamesX Tournaments team publishes guides for tournament players. For match rules see the <Link href="/fair-play" className={linkCls}>Fair Play Policy</Link>, and for entry fee questions see the <Link href="/refund-policy" className={linkCls}>Refund Policy</Link>.
      </p>
    ),
  },
  news: {
    heading: "About GamesX Tournaments news",
    listName: "GamesX Tournaments news",
    body: (
      <p>
        News covers new tournaments and schedules, results, rule changes and fair-play updates. All times are in IST. To join a lobby, go to <Link href="/tournaments" className={linkCls}>Tournaments</Link>.
      </p>
    ),
  },
};

export async function ListingIntro({ kind }: { kind: Kind }) {
  const list = await items(kind);
  const copy = COPY[kind];
  const url = `${SITE_URL}/${kind}`;
  return (
    <section aria-labelledby={`${kind}-about`} className="mt-12 max-w-3xl border-t border-border pt-8">
      {list.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            "@id": `${url}#list`,
            name: copy.listName,
            numberOfItems: list.length,
            itemListElement: list.slice(0, 100).map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: `${SITE_URL}${it.path}` })),
          }}
        />
      )}
      <h2 id={`${kind}-about`} className="font-display text-xl font-semibold tracking-tight">
        {copy.heading}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">{copy.body}</div>
      {kind === "games" && list.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2 text-sm">
          {list.map((g) => (
            <li key={g.path}>
              <Link href={g.path} className="inline-block rounded-full border border-border px-3 py-1 text-fg/85 hover:border-primary/60 hover:text-fg">
                {g.name} tournaments
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
