import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { IMAGES } from "@/lib/images";
import { Suspense } from "react";
import { TournamentsExplorer } from "@/components/tournament/TournamentsExplorer";
import { TournamentGridSkeleton } from "@/components/tournament/TournamentCard";
import { staticMetadata, staticPageJsonLd } from "@/lib/seo/staticPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { ListingIntro } from "@/components/seo/ListingIntro";
import { ApiSeed } from "@/components/layout/ApiSeed";
import { cacheKeys, DEFAULT_EXPLORER_FILTERS } from "@/lib/api/cacheKeys";
import type { SeedSpec } from "@/lib/server/apiSeed";

/** The unfiltered list, sent with the page (skipped automatically when it is very large). */
const SEED: readonly SeedSpec[] = [[cacheKeys.tournaments(DEFAULT_EXPLORER_FILTERS), "tournaments"]];

export const metadata: Metadata = staticMetadata({
  title: "Upcoming & Live Esports Tournaments",
  description: "Join daily custom-room esports tournaments in India. Filter upcoming and live lobbies by game, team size and entry fee, and see the prize pool before you register.",
  path: "/tournaments",
});

const JSON_LD = staticPageJsonLd({
  type: "CollectionPage",
  path: "/tournaments",
  name: "Esports Tournaments",
  description: "Upcoming, live and completed custom-room esports tournaments on GamesX Tournaments.",
  breadcrumb: [{ name: "Tournaments", path: "/tournaments" }],
});

export default function TournamentsPage() {
  return (
    <>
      <JsonLd data={JSON_LD} />
      <PageHero image={IMAGES.tournaments} eyebrow="Daily lobbies" title="Esports Tournaments" description="Upcoming and live custom-room lobbies for every game we host. Filter by game, team size and entry fee. All times in IST." />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <ApiSeed specs={SEED}>
          <Suspense fallback={<TournamentGridSkeleton />}>
            <TournamentsExplorer />
          </Suspense>
        </ApiSeed>
        <ListingIntro kind="tournaments" />
      </div>
    </>
  );
}
