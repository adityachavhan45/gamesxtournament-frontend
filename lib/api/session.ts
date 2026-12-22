import type { User } from "../types";

/**
 * Players and admins are separate accounts (separate tables, separate httpOnly cookies on the backend),
 * so their browser display copies live in separate slots too. Logging into one never touches the other.
 */
export type Portal = "player" | "admin";

export const SESSION_KEYS: Record<Portal, string> = {
  player: "gx_session",
  admin: "gx_admin_session",
};
export const SESSION_EVENT = "gx-session-change";

export interface Session {
  user: User;
}

const isAdminRole = (role: User["role"]) => role === "admin" || role === "super_admin";

/** `/admin/**` is the admin panel; every other route is the player-facing site. */
export function portalForPath(pathname: string | null | undefined): Portal {
  return pathname === "/admin" || pathname?.startsWith("/admin/") ? "admin" : "player";
}

export function portalForUser(user: User): Portal {
  return isAdminRole(user.role) ? "admin" : "player";
}

export function readSessionRaw(portal: Portal): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SESSION_KEYS[portal]);
  } catch {
    return null;
  }
}

/** Only accepts a user whose role belongs to the portal, so an admin can never show up on the player site. */
export function parseSession(raw: string | null, portal: Portal): Session | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as Session;
    if (!s?.user) return null;
    return portalForUser(s.user) === portal ? s : null;
  } catch {
    return null;
  }
}

export function readSession(portal: Portal): Session | null {
  return parseSession(readSessionRaw(portal), portal);
}

export function writeSession(portal: Portal, session: Session | null) {
  try {
    if (session) window.localStorage.setItem(SESSION_KEYS[portal], JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEYS[portal]);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}

/**
 * Older builds kept admins in the player slot. Move such a session to the admin slot once,
 * so the admin stays logged in to the panel and disappears from the player site.
 */
export function migrateLegacySession() {
  const raw = readSessionRaw("player");
  if (!raw || parseSession(raw, "player")) return;
  const admin = parseSession(raw, "admin");
  try {
    if (admin && !readSessionRaw("admin")) window.localStorage.setItem(SESSION_KEYS.admin, raw);
    window.localStorage.removeItem(SESSION_KEYS.player);
  } catch {
    /* storage unavailable */
  }
}
