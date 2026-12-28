import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { getTournamentForSeo } from "@/lib/server/seoData";
import { tournamentMetadata } from "@/lib/server/seoMeta";
import { Leaderboard, LeaderboardSkeleton } from "@/components/tournament/Leaderboard";
import { ResultsSeed } from "@/components/layout/PageSeeds";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return seo.tournamentIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { id } = await params;
  return tournamentMetadata(await getTournamentForSeo(id), { leaderboard: true });
}

/** Server-fetched tournament so the first HTML has the heading and details (crawlers see the real page). */
async function LeaderboardContent({ params }: Props) {
  const data = await getTournamentForSeo((await params).id);
  return (
    <ResultsSeed params={params}>
      <Leaderboard params={params} initial={data?.tournament} />
    </ResultsSeed>
  );
}

export default function LeaderboardPage({ params }: Props) {
  return (
    <Suspense fallback={<LeaderboardSkeleton />}>
      <LeaderboardContent params={params} />
    </Suspense>
  );
}
