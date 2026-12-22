import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { getTournamentForSeo } from "@/lib/server/seoData";
import { tournamentJsonLd, tournamentMetadata } from "@/lib/server/seoMeta";
import { JsonLd } from "@/components/seo/JsonLd";
import { TournamentDetail, TournamentDetailSkeleton } from "@/components/tournament/TournamentDetail";

/** The URL segment is the tournament's SEO slug (its numeric id also works for old links). */
type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return seo.tournamentIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  "use cache";
  const { id } = await params;
  return tournamentMetadata(await getTournamentForSeo(id));
}

/** Server-fetched tournament: structured data + the first render of the page content (crawlers see the real page). */
async function TournamentContent({ params }: Props) {
  const data = await getTournamentForSeo((await params).id);
  return (
    <>
      {data && !data.tournament.seo?.noindex && <JsonLd data={tournamentJsonLd(data)} />}
      <TournamentDetail params={params} initial={data?.tournament} />
    </>
  );
}

export default function TournamentPage({ params }: Props) {
  return (
    <Suspense fallback={<TournamentDetailSkeleton />}>
      <TournamentContent params={params} />
    </Suspense>
  );
}
