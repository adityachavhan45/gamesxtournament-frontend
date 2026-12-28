import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { getGameForSeo } from "@/lib/server/seoData";
import { gameJsonLd, gameMetadata } from "@/lib/server/seoMeta";
import { JsonLd } from "@/components/seo/JsonLd";
import { GameDetail, GameDetailSkeleton } from "@/components/game/GameDetail";
import { GameTournamentsSeed } from "@/components/layout/PageSeeds";

/** The URL segment is the game's SEO slug (its id also works for old links). */
type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return seo.gameIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { id } = await params;
  return gameMetadata(await getGameForSeo(id));
}

/** Server-fetched game: structured data + the first render of the page content (crawlers see the real page). */
async function GameContent({ params }: Props) {
  const game = await getGameForSeo((await params).id);
  return (
    <>
      {game && game.active && !game.seo?.noindex && <JsonLd data={gameJsonLd(game)} />}
      <GameTournamentsSeed gameId={game?.active ? game.id : null}>
        <GameDetail params={params} initial={game} />
      </GameTournamentsSeed>
    </>
  );
}

export default function GamePage({ params }: Props) {
  return (
    <Suspense fallback={<GameDetailSkeleton />}>
      <GameContent params={params} />
    </Suspense>
  );
}
