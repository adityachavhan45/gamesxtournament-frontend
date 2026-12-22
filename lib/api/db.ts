import { mockPasswords, mockUsers } from "../mock/users";
import { mockGames } from "../mock/games";
import type { Game, Post, Registration, Result, Tournament, Transaction, User } from "../types";

export interface Db {
  games: Game[];
  tournaments: Tournament[];
  registrations: Registration[];
  results: Result[];
  transactions: Transaction[];
  users: User[];
  posts: Post[];
  passwords: Record<string, string>;
}

let db: Db | null = null;

/** Lazily created in-memory store: games catalog + admin account only; everything else is added via the admin panel. */
export function getDb(): Db {
  if (!db) {
    db = {
      games: mockGames.map((g) => ({ ...g, teamSizes: [...g.teamSizes], maps: [...g.maps] })),
      tournaments: [],
      registrations: [],
      results: [],
      transactions: [],
      users: mockUsers.map((u) => ({ ...u, gameIds: { ...u.gameIds } })),
      posts: [],
      passwords: { ...mockPasswords },
    };
  }
  return db;
}

export const DELAY_MS = 300;

export function delay<T>(value: T, ms = DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));
}

export class ApiError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
    this.name = "ApiError";
  }
}

export async function fail(message: string, status = 400): Promise<never> {
  await new Promise((r) => setTimeout(r, DELAY_MS));
  throw new ApiError(message, status);
}

export function uid(prefix: string) {
  return `${prefix}${Math.random().toString(36).slice(2, 9)}`;
}


