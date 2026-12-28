import { getDb } from "./db";
import { api } from "./http";
import * as walletApi from "./wallet";
import { currentUser } from "./auth";
import * as tournamentsApi from "./tournaments";
import { readSession, writeSession } from "./session";
import * as playerAuthApi from "./playerAuth";
import type { GameIds, Registration, Result, Tournament, Transaction, User } from "../types";

export async function me(): Promise<User | null> {
  return currentUser();
}

export interface MyRegistration {
  registration: Registration;
  /** Includes roomId/roomPass once released for this player. */
  tournament: Tournament;
  result: Result | null;
}

export async function myRegistrations(): Promise<MyRegistration[]> {
  const { registrations } = await api<{ registrations: { registration: Registration; tournament: Tournament; result?: Result | null }[] }>("/me/registrations");
  const rows = await Promise.all(
    registrations.map(async ({ registration, tournament, result }) => {
      // The backend sends my result with each registration; older backends don't, so ask per tournament then.
      if (result !== undefined) return { registration, tournament, result };
      const done = tournament.status === "completed";
      const results = done ? await tournamentsApi.getResults(tournament.id) : [];
      return { registration, tournament, result: results.find((r) => r.teamName === registration.teamName) ?? null };
    }),
  );
  return rows.sort((a, b) => new Date(a.tournament.startTime).getTime() - new Date(b.tournament.startTime).getTime());
}

export interface ProfileInput {
  name: string;
  phone: string;
  ign: string;
  gameIds: GameIds;
}

/** Saved to the backend `players` table. */
export async function updateProfile(input: ProfileInput): Promise<User> {
  const user = await playerAuthApi.updateProfile(input);
  syncSession(user);
  return user;
}

/** Keeps the display copy (localStorage) and the in-memory mock user in step with the server. */
function syncSession(user: User) {
  if (readSession("player")) writeSession("player", { user });
  const db = getDb();
  const i = db.users.findIndex((u) => u.id === user.id);
  if (i >= 0) db.users[i] = { ...user };
}

/** Wallet ledger (deposits, entry fees, prizes, refunds, withdrawals). */
export async function transactions(): Promise<Transaction[]> {
  return (await walletApi.get()).wallet.transactions;
}
