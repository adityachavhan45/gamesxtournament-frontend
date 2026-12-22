import type { PrizeBreakupRow } from "@/lib/types";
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

export function PrizeTable({ rows }: { rows: PrizeBreakupRow[] }) {
  if (!rows.length) return <EmptyState title="Prize breakup not announced yet" />;
  return (
    <div className="space-y-2">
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
      <p className="text-xs text-muted">
        Ranking is based on placement/match points. Prizes are subject to fair-play review and applicable TDS.
      </p>
    </div>
  );
}
