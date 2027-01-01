import Link from "next/link";
import type { MyRegistration } from "@/lib/api";
import { formatINR, formatIST } from "@/lib/format";
import { GameBadge, StatusBadge, TeamSizeBadge } from "@/components/tournament/GameBadge";
import { RoomDetailsCard } from "@/components/tournament/RoomDetailsCard";
import { Countdown } from "@/components/ui/Countdown";
import { leaderboardPath, tournamentPath } from "@/lib/paths";
import { killPrizeNote } from "@/lib/prizes";

export function MatchCard({ item, showRoom = false, showResult = false }: { item: MyRegistration; showRoom?: boolean; showResult?: boolean }) {
  const { tournament: t, registration: r, result } = item;
  return (
    <article className="space-y-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <GameBadge game={t.game} />
        <TeamSizeBadge size={t.teamSize} />
        <StatusBadge status={t.status} />
      </div>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold tracking-tight">
            <Link href={tournamentPath(t)} className="hover:text-primary">
              {t.title}
            </Link>
          </h3>
          <p className="text-xs text-muted">
            {t.map} · {formatIST(t.startTime)} · Team <span className="text-fg">{r.teamName}</span>
          </p>
        </div>
        {t.status === "upcoming" && (
          <p className="text-sm text-primary">
            <Countdown target={t.startTime} />
          </p>
        )}
      </div>
      {r.removedAt && (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          You were removed from this tournament by the organiser.{r.removeReason && ` Reason: ${r.removeReason}.`}
          {r.paymentStatus === "refunded" && " Entry fee refunded to your wallet."}
        </p>
      )}
      {showResult && !r.removedAt &&
        (result ? (
          <dl className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            {[
              ["Rank", result.rank ? `#${result.rank}` : "-"],
              ["Kills", result.kills],
              t.survivalBased ? ["Points", result.totalPoints] : ["Per kill", formatINR(t.perKillPrize)],
              ["Prize", result.prize ? formatINR(result.prize) : "-"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-surface-2 py-2">
                <dt className="text-[11px] uppercase text-muted">{k}</dt>
                <dd className={`font-display text-lg font-semibold tracking-tight ${k === "Prize" && result.prize ? "text-gold" : ""}`}>{v}</dd>
                {k === "Prize" && killPrizeNote(result) && <dd className="text-[11px] text-muted">{killPrizeNote(result)}</dd>}
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted">{t.status === "cancelled" ? "Tournament cancelled. Entry fee refunded." : "Results pending."}</p>
        ))}
      {showRoom && !r.removedAt && <RoomDetailsCard tournament={t} registered={r.paymentStatus === "paid"} className="bg-surface-2" />}
      {(t.status === "live" || t.status === "completed") && (
        <Link href={leaderboardPath(t)} className="inline-block text-sm font-semibold text-primary hover:underline">
          View leaderboard →
        </Link>
      )}
    </article>
  );
}
