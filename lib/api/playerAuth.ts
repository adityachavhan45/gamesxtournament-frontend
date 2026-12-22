import { api } from "./http";
import type { GameIds, User } from "../types";

/**
 * Player accounts on the real backend, Google login only (`players` table, separate from admin_users).
 * Session = httpOnly cookie `gx_player`; the browser copy of the user is only for display.
 */
type Res = { user: User };

/** Sends the Firebase ID token; the backend verifies it with Google before logging in. */
export async function google(idToken: string): Promise<User> {
  return (await api<Res>("/auth/google", { method: "POST", json: { idToken } })).user;
}

/** Throws ApiError(401/403) when the session is gone or the account is banned. */
export async function me(): Promise<User> {
  return (await api<Res>("/auth/me")).user;
}

export async function updateProfile(input: { name: string; phone: string; ign: string; gameIds: GameIds }): Promise<User> {
  return (await api<Res>("/auth/me", { method: "PATCH", json: input })).user;
}

export async function logout(): Promise<void> {
  await api("/auth/logout", { method: "POST" }).catch(() => undefined);
}
