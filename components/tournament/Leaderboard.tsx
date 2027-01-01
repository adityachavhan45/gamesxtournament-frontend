"use client";

import Link from "next/link";
import { use } from "react";
import { ChevronLeft, Crosshair, Crown, Medal, Trophy } from "lucide-react";
import { useLiveTournament } from "@/hooks/useLiveTournament";
import { cn, formatINR, formatIST } from "@/lib/format";
import type { Result, Tournament } from "@/lib/types";
import { LiveBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { LinkButton } from "@/components/ui/Button";
import { GameBadge, StatusBadge, TeamSizeBadge } from "./GameBadge";
import { tournamentPath } from "@/lib/paths";
import { killPrizeNote } from "@/lib/prizes";

const podium: Record<number, { row: string; text: string; label: string }> = {
  1: { row: "bg-gold/10", text: "text-gold", label: "1st place" },
  2: { row: "bg-silver/10", text: "text-silver", label: "2nd place" },
  3: { row: "bg-bronze/10", text: "text-bronze", label: "3rd place" },
};

function RankCell({ rank }: { rank: number }) {
  if (!rank) return <span className="text-muted" aria-label="Not ranked">-</span>;
  const p = podium[rank];
  if (!p) return <span className="tabular-nums text-muted">#{rank}</span>;
  const Icon = rank === 1 ? Crown : Medal;
  return (
    <span className={cn("flex items-center gap-1 font-bold", p.text)}>
      <Icon className="size-4" aria-hidden />
      <span className="sr-only">{p.label}, rank </span>#{rank}
    </span>
  );
}

function PrizeCell({ result: r }: { result: Result }) {
  if (!r.prize) return "-";
  const note = killPrizeNote(r);
  return (
    <>
      <span className="font-semibold text-gold">{formatINR(r.prize)}</span>
      {note && <span className="block text-xs text-muted tabular-nums">{note}</span>}
    </>
  );
}

/** Kill-based only tournaments have no placement points, so those columns are left out. */
function ResultsTable({ results, showPoints }: { results: Result[]; showPoints: boolean }) {
  return (
    <>
      <div className="hidden md:block">
        <Table caption="Tournament results">
          <THead>
            <tr>
              <TH>Rank</TH>
              <TH>Player</TH>
              <TH className="text-right">Kills</TH>
              {showPoints && <TH className="text-right">Placement pts</TH>}
              {showPoints && <TH className="text-right">Total</TH>}
              <TH className="text-right">Prize</TH>
            </tr>
          </THead>
          <TBody>
            {results.map((r) => (
              <TR key={r.teamName} className={podium[r.rank]?.row}>
                <TD>
                  <RankCell rank={r.rank} />
                </TD>
                <TD className="font-semibold">{r.playerName ?? r.teamName}</TD>
                <TD className={cn("text-right tabular-nums", !showPoints && "font-display text-lg font-semibold tracking-tight")}>{r.kills}</TD>
                {showPoints && <TD className="text-right tabular-nums">{r.placementPoints}</TD>}
                {showPoints && <TD className="text-right font-display text-lg font-semibold tracking-tight tabular-nums">{r.totalPoints}</TD>}
                <TD className="text-right">
                  <PrizeCell result={r} />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </div>
      <ol className="space-y-2 md:hidden" aria-label="Tournament results">
        {results.map((r) => (
          <li key={r.teamName} className={cn("rounded-xl border border-border bg-surface p-3", podium[r.rank]?.row, podium[r.rank] && "border-transparent")}>
            <div className="flex items-center justify-between gap-2">
              <RankCell rank={r.rank} />
              <span className="font-display text-xl font-semibold tracking-tight tabular-nums">
                {showPoints ? r.totalPoints : r.kills} <span className="text-xs font-normal text-muted">{showPoints ? "pts" : r.kills === 1 ? "kill" : "kills"}</span>
              </span>
            </div>
            <p className="mt-1 font-semibold">{r.playerName ?? r.teamName}</p>
            <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {showPoints && (
                <>
                  <div>
                    <dt className="inline">Kills: </dt>
                    <dd className="inline text-fg">{r.kills}</dd>
                  </div>
                  <div>
                    <dt className="inline">Placement: </dt>
                    <dd className="inline text-fg">{r.placementPoints}</dd>
                  </div>
                </>
              )}
              {r.prize > 0 && (
                <div>
                  <dt className="inline">Prize: </dt>
                  <dd className="inline text-gold">{formatINR(r.prize)}</dd>
                  {killPrizeNote(r) && <dd className="inline"> ({killPrizeNote(r)})</dd>}
                </div>
              )}
            </dl>
          </li>
        ))}
      </ol>
    </>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-8" role="status" aria-label="Loading leaderboard">
      <Skeleton className="h-10 w-2/3" />
      <SkeletonList count={8} className="space-y-2" itemClassName="h-12" />
    </div>
  );
}

/** `initial`: the tournament fetched on the server, so the first HTML has the heading and details (SEO). */
export function Leaderboard({ params, initial }: { params: Promise<{ id: string }>; initial?: Tournament | null }) {
  const { id } = use(params);
  const live = useLiveTournament(id, { initial });
  const { results, isLive, loading, lastUpdated } = live;
  const t = loading ? (initial ?? null) : live.tournament;

  if (loading && !initial) return <LeaderboardSkeleton />;
  if (!t) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <EmptyState title="Tournament not found" action={<LinkButton href="/tournaments">Browse tournaments</LinkButton>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href={tournamentPath(t)} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ChevronLeft className="size-4" aria-hidden /> Tournament details
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        <GameBadge game={t.game} />
        <TeamSizeBadge size={t.teamSize} />
        <StatusBadge status={t.status} />
      </div>
      <h1 className="mt-2 flex items-center gap-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        <Trophy className="size-8 text-gold" aria-hidden /> {t.title}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {t.map} · {formatIST(t.startTime)} · {t.survivalBased ? "Ranked by placement points" : "Ranked by kills"}
      </p>
      {t.killBased && (
        <p className="mt-2 flex items-center gap-1.5 text-sm">
          <Crosshair className="size-4 text-primary" aria-hidden />
          <span>
            <span className="font-semibold text-gold">{formatINR(t.perKillPrize)} per kill</span>
            <span className="text-muted">{t.survivalBased ? " for teams without a rank prize" : " for everyone"}</span>
          </span>
        </p>
      )}
      {isLive && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted" aria-live="polite">
          <LiveBadge /> Updating live{lastUpdated ? ` · last update ${new Date(lastUpdated).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST` : ""}
        </p>
      )}
      <div className="mt-6">
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : results.length ? (
          <ResultsTable results={results} showPoints={t.survivalBased} />
        ) : (
          <EmptyState icon={<Trophy className="size-6" />} title="Results not published yet" description={t.status === "upcoming" ? "The match hasn't started." : "Results are usually published within an hour of the match ending."} />
        )}
      </div>
    </div>
  );
}
