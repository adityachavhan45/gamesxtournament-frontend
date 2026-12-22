import { getDb } from "./db";
import { readSession, type Portal } from "./session";
import type { User } from "../types";

/** Resolves the logged-in user against the in-memory db (re-adding them after reload). */
export function currentUser(portal: Portal = "player"): User | null {
  const session = readSession(portal);
  if (!session) return null;
  const db = getDb();
  let user = db.users.find((u) => u.id === session.user.id);
  if (!user) {
    user = { ...session.user };
    db.users.push(user);
  }
  return user;
}

export function requireUser(): User {
  const u = currentUser();
  if (!u) throw new Error("Please log in to continue.");
  return u;
}

/** Which login page is used: players and admins have separate accounts and separate logins. */
export type LoginPortal = "player" | "admin";

export function isAdminRole(role: User["role"]) {
  return role === "admin" || role === "super_admin";
}
