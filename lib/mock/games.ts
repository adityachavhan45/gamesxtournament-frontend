import type { Game } from "../types";

export const mockGames: Game[] = [
  { id: "bgmi", name: "Battlegrounds Mobile India", shortName: "BGMI", platform: "mobile", tone: "primary", teamSizes: [1, 2, 4], maps: ["Erangel", "Miramar", "Sanhok", "Vikendi", "Livik", "Nusa"], uidLabel: "Character ID", uidPlaceholder: "5123456789", active: true },
  { id: "ffmax", name: "Free Fire MAX", shortName: "FF MAX", platform: "mobile", tone: "accent", teamSizes: [1, 2, 4], maps: ["Bermuda", "Purgatory", "Kalahari", "Alpine", "NeXTerra"], uidLabel: "Player UID", uidPlaceholder: "1987654321", active: true },
  { id: "codm", name: "Call of Duty: Mobile", shortName: "COD Mobile", platform: "mobile", tone: "success", teamSizes: [1, 2, 4, 5], maps: ["Isolated", "Blackout", "Nuketown", "Firing Range"], uidLabel: "Player UID", uidPlaceholder: "6743920018347", active: true },
  { id: "valorant", name: "Valorant", shortName: "Valorant", platform: "pc", tone: "danger", teamSizes: [1, 5], maps: ["Ascent", "Bind", "Haven", "Lotus", "Sunset"], uidLabel: "Riot ID", uidPlaceholder: "Name#TAG", active: true },
  { id: "clashroyale", name: "Clash Royale", shortName: "Clash Royale", platform: "mobile", tone: "warning", teamSizes: [1, 2], maps: ["Arena"], uidLabel: "Player Tag", uidPlaceholder: "#9QJ0VRPL", active: true },
  { id: "efootball", name: "eFootball", shortName: "eFootball", platform: "cross_platform", tone: "accent", teamSizes: [1], maps: ["Online match"], uidLabel: "User ID", uidPlaceholder: "ABCD-123-456-789", active: true },
];
