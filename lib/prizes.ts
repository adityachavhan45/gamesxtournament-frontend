import { formatINR } from "./format";
import type { Result, Tournament } from "./types";

type PrizeInfo = Pick<Tournament, "prizePool" | "survivalBased" | "killBased" | "perKillPrize">;

/** What to show where a tournament's prize is summed up. `extra` is set only when both prize types are on. */
export function prizeHeadline(t: PrizeInfo): { label: string; value: string; extra?: string } {
  if (t.killBased && !t.survivalBased) return { label: "Per kill", value: formatINR(t.perKillPrize) };
  return { label: "Prize pool", value: formatINR(t.prizePool), extra: t.killBased ? `+ ${formatINR(t.perKillPrize)}/kill` : undefined };
}

export function prizeTypeLabel(t: Pick<Tournament, "survivalBased" | "killBased">): string {
  if (t.survivalBased && t.killBased) return "Survival + Kill based";
  return t.killBased ? "Kill based" : "Survival based";
}

/** Same rule as the backend (parseResults): a team that wins a survival prize gets no kill prize on top. */
export function killPrizeFor(t: Pick<Tournament, "killBased" | "perKillPrize">, kills: number, survivalPrize: number): number {
  return t.killBased && !(survivalPrize > 0) ? (kills || 0) * t.perKillPrize : 0;
}

/** "7 kills × ₹10" for a saved result that won by kills, using the rate it was saved with. */
export function killPrizeNote(r: Pick<Result, "kills" | "killPrize">): string | null {
  if (!r.killPrize || !r.kills) return null;
  return `${r.kills} ${r.kills === 1 ? "kill" : "kills"} × ${formatINR(r.killPrize / r.kills)}`;
}
