import type { Tournament } from "@/lib/types";
import { Crosshair } from "lucide-react";
import { formatINR } from "@/lib/format";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";

/** Admins type ranks by hand ("2th", "3"); show a correct ordinal for plain numbers, leave ranges like "4-10" alone. */
function rankLabel(rank: string) {
  const m = /^\s*(\d+)\s*(st|nd|rd|th)?\s*$/i.exec(rank);
  if (!m) return rank;
  const n = Number(m[1]);
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

/** Survival prizes by rank, the per-kill prize, or both. */
export function PrizeTable({ tournament: t }: { tournament: Tournament }) {
  return (
    <div className="space-y-4">
      {t.survivalBased && <SurvivalPrizes rows={t.prizeBreakup} />}
      {t.killBased && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-primary/25 bg-primary/10 p-4">
          <div>
            <p className="flex items-center gap-2 font-semibold">
              <Crosshair className="size-4 text-primary" aria-hidden /> Kill prize
            </p>
            <p className="mt-1 text-xs text-muted">
              {t.survivalBased
                ? "For every team that doesn't win a rank prize above. Paid on top of the prize pool."
                : `Every ${t.teamSize === 1 ? "player" : "team"} wins money for each kill.`}
            </p>
          </div>
          <p className="shrink-0 font-display text-lg font-semibold tracking-tight text-gold">
            {formatINR(t.perKillPrize)} <span className="text-xs font-normal text-muted">per kill</span>
          </p>
        </div>
      )}
      <p className="text-xs text-muted">
        {t.survivalBased ? "Ranking is based on placement/match points." : "Ranking is based on kills."} Prizes are subject to fair-play review and applicable TDS.
      </p>
    </div>
  );
}

function SurvivalPrizes({ rows }: { rows: Tournament["prizeBreakup"] }) {
  if (!rows.length) return <EmptyState title="Prize breakup not announced yet" />;
  return (
    <Table caption="Prize breakup">
      <THead>
        <tr>
          <TH>Rank</TH>
          <TH className="text-right">Prize</TH>
        </tr>
      </THead>
      <TBody>
        {rows.map((r) => (
          <TR key={r.rank}>
            <TD className="font-semibold">{rankLabel(r.rank)}</TD>
            <TD className="text-right font-display text-lg font-semibold tracking-tight text-gold">{formatINR(r.amount)}</TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
