import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { GamesIndex } from "@/components/game/GamesIndex";
import { IMAGES } from "@/lib/images";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { ListingIntro } from "@/components/seo/ListingIntro";
import { ApiSeed } from "@/components/layout/ApiSeed";
import { cacheKeys } from "@/lib/api/cacheKeys";
import type { SeedSpec } from "@/lib/server/apiSeed";

/** Open-lobby counts on the game tiles (the game list itself comes with every page, see SiteShell). */
const SEED: readonly SeedSpec[] = [[cacheKeys.gameCounts(), "counts"]];

export const metadata: Metadata = staticMetadata({
  title: "Esports Games: BGMI, Free Fire MAX & More",
  description: "All games with tournaments on GamesX Tournaments, from BGMI and Free Fire MAX to Valorant and COD Mobile. Open a game to see modes, maps and upcoming lobbies.",
  path: "/games",
});

const JSON_LD = staticPageJsonLd({
  type: "CollectionPage",
  path: "/games",
  name: "Games on GamesX Tournaments",
  description: "Every game GamesX Tournaments runs esports tournaments for.",
  breadcrumb: [{ name: "Games", path: "/games" }],
});

export default function GamesPage() {
  return (
    <>
      <JsonLd data={JSON_LD} />
      <PageHero image={IMAGES.stadium} eyebrow="Pick your game" title="Tournament Games" description="Every game we host esports tournaments for. Open one to see its modes, maps and upcoming lobbies." />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <ApiSeed specs={SEED}>
          <GamesIndex />
        </ApiSeed>
        <ListingIntro kind="games" />
      </div>
    </>
  );
}
