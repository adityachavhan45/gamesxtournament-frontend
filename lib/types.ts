export type Role = "guest" | "player" | "admin" | "super_admin";
export type GamePlatform = "mobile" | "pc" | "console" | "cross_platform";
export type Tone = "primary" | "accent" | "success" | "warning" | "danger";

/** Search-engine settings for a game or tournament page (set in the admin panel). */
export interface SeoFields {
  /** <title>; empty → the name/title is used. ~50–60 characters shows fully on Google. */
  metaTitle: string;
  /** Meta description; ~120–160 characters. */
  metaDescription: string;
  /** The phrase the page should rank for (an editing aid; not output as a meta tag). */
  focusKeyword: string;
  /** true → "noindex": keep this page out of search results and the sitemap. */
  noindex: boolean;
}

/** A game the platform runs tournaments for. Managed by admins. */
export interface Game {
  /** URL-safe id, lowercase letters/numbers only (e.g. "bgmi", "valorant"). */
  id: string;
  name: string;
  shortName: string;
  platform: GamePlatform;
  tone: Tone;
  /** Allowed players per team (1 = solo). */
  teamSizes: number[];
  maps: string[];
  /** Label for the in-game player ID (e.g. "Character ID", "Riot ID"). */
  uidLabel: string;
  uidPlaceholder: string;
  /** Cover image: an https URL or an uploaded image (data URL). Falls back to a platform photo when empty. */
  image?: string;
  /** Rich-text description (HTML from the admin editor). */
  description?: string;
  active: boolean;
  /** Public URL: /games/<slug>. */
  slug?: string;
  seo?: SeoFields;
  /** When the game was added (from the backend). Tournaments grouped by game list the oldest game first. */
  createdAt?: string;
  updatedAt?: string;
}
export type TournamentStatus = "upcoming" | "live" | "completed" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "removed";

/** Saved in-game IDs keyed by Game.id. */
export type GameIds = Record<string, string>;

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  /** In-game name (IGN) the player uses in matches; auto-filled when joining a tournament. */
  ign?: string;
  gameIds: GameIds;
  banned: boolean;
  avatarUrl?: string;
  createdAt: string;
}

export interface PrizeBreakupRow {
  rank: string;
  amount: number;
}

export interface Tournament {
  id: string;
  title: string;
  /** Game.id */
  game: string;
  /** Players per team (1 = solo). */
  teamSize: number;
  map: string;
  /** Feature image (Cloudinary URL). Falls back to the game's image when empty. */
  image?: string;
  entryFee: number;
  prizePool: number;
  prizeBreakup: PrizeBreakupRow[];
  /** Prizes by placement (prizePool + prizeBreakup). At least one of survivalBased / killBased is on. */
  survivalBased: boolean;
  /** Prizes by kills: every team without a survival prize gets kills × perKillPrize, on top of the pool. */
  killBased: boolean;
  /** Rupees per kill; 0 when killBased is off. */
  perKillPrize: number;
  slots: number;
  filledSlots: number;
  startTime: string;
  status: TournamentStatus;
  rules: string[];
  roomId?: string;
  roomPass?: string;
  /** Public URL: /tournaments/<slug>. */
  slug?: string;
  seo?: SeoFields;
  updatedAt?: string;
}

export interface RegistrationPlayer {
  ign: string;
  uid: string;
}

export interface Registration {
  id: string;
  tournamentId: string;
  userId: string;
  teamName: string;
  players: RegistrationPlayer[];
  paymentStatus: PaymentStatus;
  /** Set when an admin removed this team (paymentStatus tells whether the fee was refunded). */
  removedAt?: string;
  removeReason?: string;
  createdAt: string;
}

export interface Result {
  tournamentId: string;
  rank: number;
  teamName: string;
  /** Account name of the player who registered the team; shown on the leaderboard. */
  playerName?: string;
  kills: number;
  placementPoints: number;
  totalPoints: number;
  /** Full amount the team gets. */
  prize: number;
  /** Part of `prize` that came from kills. */
  killPrize: number;
}

export type PostType = "blog" | "news";

/** A blog article or news item. Written in the admin panel; stored by the backend (`posts` table). */
export interface Post {
  id: string;
  type: PostType;
  /** Public URL: /blog/<slug> or /news/<slug>. Unique within its type. */
  slug: string;
  title: string;
  /** Short summary for cards and the page intro. */
  excerpt: string;
  /** Sanitized rich-text HTML. Empty in list responses (only the detail page needs it). */
  content: string;
  /** Minutes to read, worked out by the backend. */
  readingMinutes: number;
  /** Cover image URL (Cloudinary). None → a default photo is shown. */
  image?: string;
  author: string;
  category: string;
  /** Visible on the site once published AND this time has passed (a future date schedules it). */
  publishedAt: string;
  published: boolean;
  seo?: SeoFields;
  updatedAt?: string;
}

export type TransactionType = "deposit" | "entry_fee" | "prize" | "refund" | "withdrawal" | "admin_credit" | "admin_debit";

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  tournamentId?: string;
  description: string;
  status: "success" | "pending" | "failed";
  /** Wallet balance right after this transaction (backend ledger). */
  balanceAfter?: number;
  createdAt: string;
}

export type WithdrawalStatus = "pending" | "completed" | "rejected";

export interface Withdrawal {
  id: string;
  amount: number;
  method: "upi" | "bank";
  upiId?: string;
  accountName?: string;
  accountNumber?: string;
  ifsc?: string;
  status: WithdrawalStatus;
  adminNote?: string;
  processedAt?: string;
  createdAt: string;
}

/** Player wallet (whole rupees). `available` = balance − pending withdrawals. */
export interface WalletSummary {
  balance: number;
  pendingWithdrawal: number;
  available: number;
  transactions: Transaction[];
  withdrawals: Withdrawal[];
}

export interface WalletLimits {
  paymentsEnabled: boolean;
  minDeposit: number;
  maxDeposit: number;
  minWithdrawal: number;
}

export type WithdrawalInput =
  | { amount: number; method: "upi"; upiId: string }
  | { amount: number; method: "bank"; accountName: string; accountNumber: string; ifsc: string };

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface TournamentFilters {
  game?: string;
  teamSize?: number;
  status?: TournamentStatus;
  price?: "free" | "paid";
  sort?: "start" | "prize";
}

/** Who tournaments, wallets and withdrawals belong to. Player accounts, games and posts are shared. */
export type Channel = "website" | "app";

export interface AdminStats {
  totalUsers: number;
  activeTournaments: number;
  registrationsToday: number;
  revenue: number;
  prizesPaid: number;
  pendingWithdrawals: number;
  /** Mobile app only: UPI payments waiting for approval. */
  pendingDeposits?: number;
}

export type TournamentInput = Omit<Tournament, "id" | "filledSlots" | "status" | "roomId" | "roomPass" | "slug" | "seo" | "updatedAt"> & {
  status?: TournamentStatus;
  seo: SeoInput;
};



/** What the admin forms send: the slug travels inside `seo` (empty → generated by the backend). */
export type SeoInput = SeoFields & { slug: string };

export type GameInput = Omit<Game, "slug" | "seo" | "updatedAt"> & { seo: SeoInput };

export type PostInput = Pick<Post, "title" | "excerpt" | "content" | "author" | "category" | "publishedAt" | "published"> & { image?: string; seo: SeoInput };

export interface JoinInput {
  teamName: string;
  players: RegistrationPlayer[];
}

export interface LiveTournamentState {
  tournament: Tournament | null;
  results: Result[];
  isLive: boolean;
  roomReleased: boolean;
  lastUpdated: number | null;
  loading: boolean;
}

export interface PublicStats {
  prizesDistributed: number;
  tournamentsHosted: number;
  playersRegistered: number;
  gamesSupported: number;
}
