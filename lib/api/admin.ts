import { api, orNull, query, seg } from "./http";
import type { AdminStats, Channel, Game, GameInput, Post, PostInput, PostType, Registration, Result, Role, Tournament, TournamentInput, TournamentStatus, User, WalletSummary, Withdrawal, WithdrawalStatus } from "../types";

export interface AdminRegistrationRow extends Registration {
  tournamentTitle: string;
  tournamentSlug?: string;
  userName: string;
  userEmail?: string;
  entryFee?: number;
}

export interface PrizePayoutReport {
  paid: { teamName: string; amount: number }[];
  alreadyPaid: { teamName: string; amount: number }[];
  /** Result team names that match no registered team (pay them manually from Users). */
  unmatched: string[];
}

export interface ResultInput {
  teamName: string;
  /** 0 = not ranked by the admin. */
  rank: number;
  kills: number;
  placementPoints: number;
  /** Survival prize only; the backend adds the kill prize. */
  prize: number;
}

export interface PlayerWallet {
  player: AdminPlayer;
  wallet: WalletSummary;
}

export interface WalletAdjustInput {
  type: "prize" | "admin_credit" | "admin_debit";
  amount: number;
  note: string;
}

export type AdminPlayer = User & { walletBalance: number; pendingWithdrawal: number };

export type AdminWithdrawal = Withdrawal & { player: { id: string; name: string; email: string; phone: string; walletBalance: number } };

/**
 * Everything the website and the mobile app keep separate: tournaments, wallets and withdrawals.
 * Same calls for both; the channel decides whose data they work on. Components get theirs from useAdminChannel().
 */
export function channelApi(channel: Channel) {
  const base = channel === "app" ? "/admin/app" : "/admin";

  /* ---------- Dashboard ---------- */

  async function stats(): Promise<AdminStats> {
    return api<AdminStats>(`${base}/tournaments/stats`);
  }

  async function recentRegistrations(count = 8): Promise<AdminRegistrationRow[]> {
    const { registrations } = await api<{ registrations: AdminRegistrationRow[] }>(`${base}/tournaments/registrations/recent${query({ count })}`);
    return registrations;
  }

  /* ---------- Tournaments (backend) ---------- */

  async function listTournaments(params: { search?: string; status?: TournamentStatus } = {}): Promise<Tournament[]> {
    const { tournaments } = await api<{ tournaments: Tournament[] }>(`${base}/tournaments${query(params)}`);
    return tournaments;
  }

  async function getTournament(id: string): Promise<Tournament | null> {
    const r = await orNull(api<{ tournament: Tournament }>(`${base}/tournaments/${seg(id)}`));
    return r?.tournament ?? null;
  }

  async function createTournament(input: TournamentInput): Promise<Tournament> {
    const { tournament } = await api<{ tournament: Tournament }>(`${base}/tournaments`, { method: "POST", json: input });
    return tournament;
  }

  async function updateTournament(id: string, input: TournamentInput): Promise<Tournament> {
    const { tournament } = await api<{ tournament: Tournament }>(`${base}/tournaments/${seg(id)}`, { method: "PUT", json: input });
    return tournament;
  }

  /** Also deletes its feature image from Cloudinary (unless used elsewhere). */
  async function deleteTournament(id: string): Promise<ImageCleanup | undefined> {
    const r = await api<{ images?: ImageCleanup }>(`${base}/tournaments/${seg(id)}`, { method: "DELETE" });
    return r.images;
  }

  /** Cancels the tournament; the backend refunds every entry fee to the players' wallets. */
  async function cancelTournament(id: string): Promise<Tournament> {
    const { tournament } = await api<{ tournament: Tournament; refunded: number }>(`${base}/tournaments/${seg(id)}/cancel`, { method: "POST" });
    return tournament;
  }

  async function tournamentRegistrations(id: string): Promise<AdminRegistrationRow[]> {
    const { registrations } = await api<{ registrations: AdminRegistrationRow[] }>(`${base}/tournaments/${seg(id)}/registrations`);
    return registrations;
  }

  /** Removes one team, frees its slot and refunds the entry fee to the player's wallet. */
  async function removeRegistration(id: string, registrationId: string, input: { reason: string }): Promise<{ registration: Registration; refunded: number }> {
    return api(`${base}/tournaments/${seg(id)}/registrations/${seg(registrationId)}/remove`, { method: "POST", json: input });
  }

  /** Credits each result's prize to the matching team's wallet. Each team is paid only once. */
  async function payPrizes(id: string): Promise<PrizePayoutReport> {
    const { report } = await api<{ report: PrizePayoutReport }>(`${base}/tournaments/${seg(id)}/pay-prizes`, { method: "POST" });
    return report;
  }

  async function publishRoom(id: string, roomId: string, roomPass: string): Promise<Tournament> {
    const { tournament } = await api<{ tournament: Tournament }>(`${base}/tournaments/${seg(id)}/room`, { method: "PUT", json: { roomId, roomPass } });
    return tournament;
  }

  async function saveResults(id: string, rows: ResultInput[], markCompleted = true): Promise<Result[]> {
    const { results } = await api<{ results: Result[] }>(`${base}/tournaments/${seg(id)}/results`, { method: "PUT", json: { rows, markCompleted } });
    return results;
  }

  /* ---------- Players (backend `players` table) ---------- */

  async function listUsers(search = ""): Promise<AdminPlayer[]> {
    const { players } = await api<{ players: AdminPlayer[] }>(`${base}/players${query({ search })}`);
    return players;
  }

  async function setBanned(userId: string, banned: boolean): Promise<AdminPlayer> {
    const { player } = await api<{ player: AdminPlayer }>(`${base}/players/${seg(userId)}/ban`, { method: "POST", json: { banned } });
    return player;
  }

  async function playerWallet(userId: string): Promise<PlayerWallet> {
    return api<PlayerWallet>(`${base}/players/${seg(userId)}/wallet`);
  }

  /** Adds (prize / credit) or deducts money from a player's wallet. */
  async function adjustWallet(userId: string, input: WalletAdjustInput): Promise<PlayerWallet> {
    return api<PlayerWallet>(`${base}/players/${seg(userId)}/wallet`, { method: "POST", json: input });
  }

  /* ---------- Withdrawals ---------- */

  async function listWithdrawals(status?: WithdrawalStatus): Promise<{ withdrawals: AdminWithdrawal[]; pending: { count: number; total: number } }> {
    return api(`${base}/withdrawals${query({ status })}`);
  }

  /** Mark as paid (after sending the money). This is when the amount leaves the player's wallet. */
  async function completeWithdrawal(id: string, note: string): Promise<AdminWithdrawal> {
    const { withdrawal } = await api<{ withdrawal: AdminWithdrawal }>(`${base}/withdrawals/${seg(id)}/complete`, { method: "POST", json: { note } });
    return withdrawal;
  }

  async function rejectWithdrawal(id: string, note: string): Promise<AdminWithdrawal> {
    const { withdrawal } = await api<{ withdrawal: AdminWithdrawal }>(`${base}/withdrawals/${seg(id)}/reject`, { method: "POST", json: { note } });
    return withdrawal;
  }

  /** Final standings from the channel's public API. */
  async function getResults(id: string): Promise<Result[]> {
    const r = await orNull(api<{ results: Result[] }>(`${channel === "app" ? "/app" : ""}/tournaments/${seg(id)}/results`));
    return r?.results ?? [];
  }

  return { stats, recentRegistrations, listTournaments, getTournament, createTournament, updateTournament, deleteTournament, cancelTournament, tournamentRegistrations, removeRegistration, payPrizes, publishRoom, saveResults, listUsers, setBanned, playerWallet, adjustWallet, listWithdrawals, completeWithdrawal, rejectWithdrawal, getResults };
}

export type AdminChannelApi = ReturnType<typeof channelApi>;

/* ---------- Mobile app payments ---------- */

export interface AppPaymentSettings {
  upiEnabled: boolean;
  upiId: string;
  upiName: string;
  updatedAt: string | null;
}

export interface AppPaymentSettingsState {
  settings: AppPaymentSettings;
  /** Only a super admin can change where players' money goes. */
  canEdit: boolean;
}

export async function appPaymentSettings(): Promise<AppPaymentSettingsState> {
  return api<AppPaymentSettingsState>("/admin/app/payments/settings");
}

export async function saveAppPaymentSettings(input: Pick<AppPaymentSettings, "upiEnabled" | "upiId" | "upiName">): Promise<AppPaymentSettingsState> {
  return api<AppPaymentSettingsState>("/admin/app/payments/settings", { method: "PUT", json: input });
}

/** A QR image players pay to in the app, for one fixed amount. Only one per amount is active; players see the active ones. */
export interface PaymentQr {
  id: string;
  amount: number;
  image: string;
  accountName: string;
  upiId: string;
  active: boolean;
}

export interface PaymentQrState {
  qrs: PaymentQr[];
  /** Only a super admin can change them. */
  canEdit: boolean;
}

const QRS_PATH = "/admin/app/payments/qrs";

export async function paymentQrs(): Promise<PaymentQrState> {
  return api<PaymentQrState>(QRS_PATH);
}

/** `image` is a new upload as a data URL; the backend stores it. */
export async function addPaymentQr(input: Omit<PaymentQr, "id">): Promise<PaymentQrState> {
  return api<PaymentQrState>(QRS_PATH, { method: "POST", json: input });
}

/** Switching one on switches off the other QRs of the same amount. */
export async function setPaymentQrActive(id: string, active: boolean): Promise<PaymentQrState> {
  return api<PaymentQrState>(`${QRS_PATH}/${seg(id)}/active`, { method: "PATCH", json: { active } });
}

export async function deletePaymentQr(id: string): Promise<PaymentQrState> {
  return api<PaymentQrState>(`${QRS_PATH}/${seg(id)}`, { method: "DELETE" });
}

export type UpiDepositStatus = "pending" | "approved" | "rejected";

/** A direct UPI payment a player reported in the app. Credited only once an admin approves it. */
export interface UpiDeposit {
  id: string;
  amount: number;
  utr: string;
  paidTo: string;
  status: UpiDepositStatus;
  adminNote?: string;
  processedAt?: string;
  createdAt: string;
  player: { id: string; name: string; email: string; phone: string; walletBalance: number };
}

/** `utr` matches any part of the UTR number. */
export async function listUpiDeposits({ status, utr }: { status?: UpiDepositStatus; utr?: string }): Promise<{ deposits: UpiDeposit[]; pending: { count: number; total: number } }> {
  return api(`/admin/app/payments/deposits${query({ status, utr })}`);
}

export async function approveUpiDeposit(id: string): Promise<UpiDeposit> {
  return (await api<{ deposit: UpiDeposit }>(`/admin/app/payments/deposits/${seg(id)}/approve`, { method: "POST" })).deposit;
}

export async function rejectUpiDeposit(id: string, note: string): Promise<UpiDeposit> {
  return (await api<{ deposit: UpiDeposit }>(`/admin/app/payments/deposits/${seg(id)}/reject`, { method: "POST", json: { note } })).deposit;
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

/* ---------- Mobile app APK (stored in Cloudflare R2) ---------- */

export interface AppRelease {
  version: string;
  /** Public download link (the R2 bucket's custom domain). */
  url: string;
  size: number;
  notes: string;
  publishedAt: string;
}

export interface AppReleaseState {
  /** False until the R2 keys are in backend/.env. */
  configured: boolean;
  /** Newest first; the first one is what /download serves. */
  releases: AppRelease[];
  /** Only a super admin can upload or delete. */
  canEdit: boolean;
}

const RELEASE_PATH = "/admin/app/release";

export async function appReleases(): Promise<AppReleaseState> {
  return api<AppReleaseState>(RELEASE_PATH);
}

/** A short-lived URL to PUT the APK straight to R2 (the file never goes through our server). */
export async function appReleaseUploadUrl(input: { version: string; size: number }): Promise<{ uploadUrl: string; contentType: string }> {
  return api(`${RELEASE_PATH}/upload-url`, { method: "POST", json: input });
}

export async function publishAppRelease(input: { version: string; notes: string }): Promise<AppReleaseState> {
  return api<AppReleaseState>(RELEASE_PATH, { method: "POST", json: input });
}

export async function deleteAppRelease(version: string): Promise<AppReleaseState> {
  return api<AppReleaseState>(`${RELEASE_PATH}/${seg(version)}`, { method: "DELETE" });
}
