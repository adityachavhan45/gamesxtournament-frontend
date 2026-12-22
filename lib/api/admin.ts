import { api, orNull, query, seg } from "./http";
import type { AdminStats, Game, GameInput, Post, PostInput, PostType, Registration, Result, Role, Tournament, TournamentInput, TournamentStatus, User, WalletSummary, Withdrawal, WithdrawalStatus } from "../types";

/* ---------- Dashboard ---------- */

export async function stats(): Promise<AdminStats> {
  return api<AdminStats>("/admin/tournaments/stats");
}

export interface AdminRegistrationRow extends Registration {
  tournamentTitle: string;
  tournamentSlug?: string;
  userName: string;
  userEmail?: string;
  entryFee?: number;
}

export async function recentRegistrations(count = 8): Promise<AdminRegistrationRow[]> {
  const { registrations } = await api<{ registrations: AdminRegistrationRow[] }>(`/admin/tournaments/registrations/recent${query({ count })}`);
  return registrations;
}

/* ---------- Tournaments (backend) ---------- */

export async function listTournaments(params: { search?: string; status?: TournamentStatus } = {}): Promise<Tournament[]> {
  const { tournaments } = await api<{ tournaments: Tournament[] }>(`/admin/tournaments${query(params)}`);
  return tournaments;
}

export async function getTournament(id: string): Promise<Tournament | null> {
  const r = await orNull(api<{ tournament: Tournament }>(`/admin/tournaments/${seg(id)}`));
  return r?.tournament ?? null;
}

export async function createTournament(input: TournamentInput): Promise<Tournament> {
  const { tournament } = await api<{ tournament: Tournament }>("/admin/tournaments", { method: "POST", json: input });
  return tournament;
}

export async function updateTournament(id: string, input: TournamentInput): Promise<Tournament> {
  const { tournament } = await api<{ tournament: Tournament }>(`/admin/tournaments/${seg(id)}`, { method: "PUT", json: input });
  return tournament;
}

/** Also deletes its feature image from Cloudinary (unless used elsewhere). */
export async function deleteTournament(id: string): Promise<ImageCleanup | undefined> {
  const r = await api<{ images?: ImageCleanup }>(`/admin/tournaments/${seg(id)}`, { method: "DELETE" });
  return r.images;
}

/** Cancels the tournament; the backend refunds every entry fee to the players' wallets. */
export async function cancelTournament(id: string): Promise<Tournament> {
  const { tournament } = await api<{ tournament: Tournament; refunded: number }>(`/admin/tournaments/${seg(id)}/cancel`, { method: "POST" });
  return tournament;
}

export async function tournamentRegistrations(id: string): Promise<AdminRegistrationRow[]> {
  const { registrations } = await api<{ registrations: AdminRegistrationRow[] }>(`/admin/tournaments/${seg(id)}/registrations`);
  return registrations;
}

/** Removes one team, frees its slot and refunds the entry fee to the player's wallet. */
export async function removeRegistration(id: string, registrationId: string, input: { reason: string }): Promise<{ registration: Registration; refunded: number }> {
  return api(`/admin/tournaments/${seg(id)}/registrations/${seg(registrationId)}/remove`, { method: "POST", json: input });
}

export interface PrizePayoutReport {
  paid: { teamName: string; amount: number }[];
  alreadyPaid: { teamName: string; amount: number }[];
  /** Result team names that match no registered team (pay them manually from Users). */
  unmatched: string[];
}

/** Credits each result's prize to the matching team's wallet. Each team is paid only once. */
export async function payPrizes(id: string): Promise<PrizePayoutReport> {
  const { report } = await api<{ report: PrizePayoutReport }>(`/admin/tournaments/${seg(id)}/pay-prizes`, { method: "POST" });
  return report;
}

export async function publishRoom(id: string, roomId: string, roomPass: string): Promise<Tournament> {
  const { tournament } = await api<{ tournament: Tournament }>(`/admin/tournaments/${seg(id)}/room`, { method: "PUT", json: { roomId, roomPass } });
  return tournament;
}

export interface ResultInput {
  teamName: string;
  rank: number;
  kills: number;
  placementPoints: number;
  /** Survival prize only; the backend adds the kill prize. */
  prize: number;
}

export async function saveResults(id: string, rows: ResultInput[], markCompleted = true): Promise<Result[]> {
  const { results } = await api<{ results: Result[] }>(`/admin/tournaments/${seg(id)}/results`, { method: "PUT", json: { rows, markCompleted } });
  return results;
}

/* ---------- Players (backend `players` table) ---------- */

export type AdminPlayer = User & { walletBalance: number; pendingWithdrawal: number };

export async function listUsers(search = ""): Promise<AdminPlayer[]> {
  const { players } = await api<{ players: AdminPlayer[] }>(`/admin/players${query({ search })}`);
  return players;
}

export async function setBanned(userId: string, banned: boolean): Promise<AdminPlayer> {
  const { player } = await api<{ player: AdminPlayer }>(`/admin/players/${seg(userId)}/ban`, { method: "POST", json: { banned } });
  return player;
}

export interface PlayerWallet {
  player: AdminPlayer;
  wallet: WalletSummary;
}

export async function playerWallet(userId: string): Promise<PlayerWallet> {
  return api<PlayerWallet>(`/admin/players/${seg(userId)}/wallet`);
}

export interface WalletAdjustInput {
  type: "prize" | "admin_credit" | "admin_debit";
  amount: number;
  note: string;
}

/** Adds (prize / credit) or deducts money from a player's wallet. */
export async function adjustWallet(userId: string, input: WalletAdjustInput): Promise<PlayerWallet> {
  return api<PlayerWallet>(`/admin/players/${seg(userId)}/wallet`, { method: "POST", json: input });
}

/* ---------- Withdrawals ---------- */

export type AdminWithdrawal = Withdrawal & { player: { id: string; name: string; email: string; phone: string; walletBalance: number } };

export async function listWithdrawals(status?: WithdrawalStatus): Promise<{ withdrawals: AdminWithdrawal[]; pending: { count: number; total: number } }> {
  return api(`/admin/withdrawals${query({ status })}`);
}

/** Mark as paid (after sending the money). This is when the amount leaves the player's wallet. */
export async function completeWithdrawal(id: string, note: string): Promise<AdminWithdrawal> {
  const { withdrawal } = await api<{ withdrawal: AdminWithdrawal }>(`/admin/withdrawals/${seg(id)}/complete`, { method: "POST", json: { note } });
  return withdrawal;
}

export async function rejectWithdrawal(id: string, note: string): Promise<AdminWithdrawal> {
  const { withdrawal } = await api<{ withdrawal: AdminWithdrawal }>(`/admin/withdrawals/${seg(id)}/reject`, { method: "POST", json: { note } });
  return withdrawal;
}

/* ---------- Posts (backend: blog and news each have their own routes) ---------- */

const postsPath = (type: PostType, id?: string) => `/admin/posts/${type}${id ? `/${seg(id)}` : ""}`;

export async function listPosts(type: PostType): Promise<Post[]> {
  return (await api<{ posts: Post[] }>(postsPath(type))).posts;
}

export async function getPost(type: PostType, id: string): Promise<Post | null> {
  return (await orNull(api<{ post: Post }>(postsPath(type, id))))?.post ?? null;
}

export async function createPost(type: PostType, input: PostInput): Promise<Post> {
  return (await api<{ post: Post }>(postsPath(type), { method: "POST", json: input })).post;
}

export async function updatePost(type: PostType, id: string, input: PostInput): Promise<Post> {
  return (await api<{ post: Post }>(postsPath(type, id), { method: "PUT", json: input })).post;
}

export async function setPostPublished(type: PostType, id: string, published: boolean): Promise<Post> {
  return (await api<{ post: Post }>(`${postsPath(type, id)}/published`, { method: "PATCH", json: { published } })).post;
}

export async function deletePost(type: PostType, id: string): Promise<{ ok: true }> {
  return api<{ ok: true }>(postsPath(type, id), { method: "DELETE" });
}

/* ---------- Admins (super admin only, backend) ---------- */

/** An admin-panel account as the super admin sees it. */
export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Extract<Role, "admin" | "super_admin">;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export async function listAdmins(): Promise<AdminAccount[]> {
  const { admins } = await api<{ admins: AdminAccount[] }>("/admin/admins");
  return admins;
}

export interface AdminAccountInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Extract<Role, "admin" | "super_admin">;
}

/** Creates a separate admin-panel account (admins don't share accounts with players). */
export async function addAdmin(input: AdminAccountInput): Promise<AdminAccount> {
  const { admin } = await api<{ admin: AdminAccount }>("/admin/admins", { method: "POST", json: input });
  return admin;
}

/** Also logs that admin out, so their next login uses the new role. */
export async function changeRole(adminId: string, role: Extract<Role, "admin" | "super_admin">): Promise<AdminAccount> {
  const { admin } = await api<{ admin: AdminAccount }>(`/admin/admins/${seg(adminId)}/role`, { method: "PATCH", json: { role } });
  return admin;
}

/** Sets a new password for a normal admin and logs them out on every device. */
export async function setAdminPassword(adminId: string, password: string): Promise<void> {
  await api(`/admin/admins/${seg(adminId)}/password`, { method: "PUT", json: { password } });
}

export async function removeAdmin(adminId: string): Promise<void> {
  await api(`/admin/admins/${seg(adminId)}`, { method: "DELETE" });
}

/* ---------- Games (backend) ---------- */

export type AdminGame = Game & { tournamentCount: number };

export async function listGames(): Promise<AdminGame[]> {
  const { games } = await api<{ games: AdminGame[] }>("/admin/games");
  return games;
}

export async function getGame(id: string): Promise<AdminGame | null> {
  const r = await orNull(api<{ game: AdminGame }>(`/admin/games/${seg(id)}`));
  return r?.game ?? null;
}

export async function createGame(input: GameInput): Promise<Game> {
  const { game } = await api<{ game: Game }>("/admin/games", { method: "POST", json: input });
  return game;
}

/** `input.image` / `description` may contain new uploads as data URLs; the backend stores them as files. */
export async function updateGame(id: string, input: GameInput): Promise<Game> {
  const { game } = await api<{ game: Game }>(`/admin/games/${seg(id)}`, { method: "PUT", json: input });
  return game;
}

/** What happened to the deleted record's images on Cloudinary. */
export interface ImageCleanup {
  deleted: number;
  failed: number;
  /** Still used by another game/tournament, so left in place. */
  kept: number;
}

/** One line for the toast after a delete. */
export function describeCleanup(c: ImageCleanup | undefined): string | undefined {
  if (!c) return undefined;
  const parts: string[] = [];
  if (c.deleted) parts.push(`${c.deleted} image${c.deleted === 1 ? "" : "s"} removed from Cloudinary`);
  if (c.kept) parts.push(`${c.kept} kept (used elsewhere)`);
  if (c.failed) parts.push(`${c.failed} couldn't be removed. Delete ${c.failed === 1 ? "it" : "them"} in the Cloudinary console`);
  return parts.length ? `${parts.join(", ")}.` : undefined;
}

/** Refused (409) while tournaments use the game. Also deletes its images from Cloudinary. */
export async function deleteGame(id: string): Promise<ImageCleanup | undefined> {
  const r = await api<{ images?: ImageCleanup }>(`/admin/games/${seg(id)}`, { method: "DELETE" });
  return r.images;
}

export async function setGameActive(id: string, active: boolean): Promise<Game> {
  const { game } = await api<{ game: Game }>(`/admin/games/${seg(id)}/active`, { method: "PATCH", json: { active } });
  return game;
}
