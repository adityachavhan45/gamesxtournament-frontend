import { formatINR, formatIST, PLATFORM_LABEL, teamSizeLabel } from "./format";
import type { GamePlatform } from "./types";

/** Used when a game has no meta description. Same text in the admin preview and the real page. */
export function defaultGameDescription(g: { name: string; platform: GamePlatform; teamSizes: number[] }) {
  const sizes = g.teamSizes.map(teamSizeLabel).join(", ");
  return `Play ${g.name} esports tournaments on GamesX Tournaments: ${PLATFORM_LABEL[g.platform]}, ${sizes}. Daily lobbies, small entry fees and real prize money.`.slice(0, 160);
}

/** Used when a tournament has no meta description. */
export function defaultTournamentDescription(t: { title: string; startTime?: string; entryFee: number; prizePool: number; teamSize: number; map: string }, gameName?: string) {
  const when = t.startTime ? ` on ${formatIST(t.startTime)}` : "";
  const fee = t.entryFee === 0 ? "free entry" : `${formatINR(t.entryFee)} entry`;
  return `${t.title}: ${gameName ? `${gameName} ` : ""}${teamSizeLabel(t.teamSize)} tournament on ${t.map}${when}. Prize pool ${formatINR(t.prizePool)}, ${fee}. Register on GamesX Tournaments.`.slice(0, 160);
}
