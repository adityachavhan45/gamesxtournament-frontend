"use client";

import { usePathname } from "next/navigation";
import { createContext, createElement, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import * as adminAuthApi from "./api/adminAuth";
import * as playerAuthApi from "./api/playerAuth";
import { migrateLegacySession, parseSession, portalForPath, portalForUser, readSessionRaw, SESSION_EVENT, SESSION_KEYS, writeSession, type Portal } from "./api/session";
import type { Role, User } from "./types";

interface AuthContextValue {
  /** false until the client has read localStorage (SSR/prerender + first hydration pass). */
  ready: boolean;
  /**
   * Which session this page sees: "admin" under /admin, "player" everywhere else.
   * The two are independent, a logged-in admin is invisible on the player site and vice versa.
   */
  portal: Portal;
  user: User | null;
  role: Role;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  /** Admin panel login (email + password). */
  login: (email: string, password: string) => Promise<User>;
  /** Player login AND sign-up, Google only (Firebase popup, verified by the backend). */
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  refresh: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const WATCHED_KEYS = new Set(Object.values(SESSION_KEYS));

function subscribe(cb: () => void) {
  migrateLegacySession();
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || WATCHED_KEYS.has(e.key)) cb();
  };
  window.addEventListener(SESSION_EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SESSION_EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

const getServerSnapshot = (): string | null | undefined => undefined;

export function AuthProvider({ children }: { children: ReactNode }) {
  const portal = portalForPath(usePathname());
  const getSnapshot = useCallback((): string | null => readSessionRaw(portal), [portal]);
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, getSnapshot, getServerSnapshot);
  const ready = raw !== undefined;
  const user = useMemo(() => (raw ? parseSession(raw, portal)?.user ?? null : null), [raw, portal]);

  const login = useCallback(async (email: string, password: string) => {
    const u = await adminAuthApi.login(email, password);
    writeSession("admin", { user: u });
    return u;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const { signInWithGoogle } = await import("./firebase");
    const profile = await signInWithGoogle();
    const u = await playerAuthApi.google(profile.idToken);
    writeSession("player", { user: u });
    return u;
  }, []);

  /** Logs out of this page's portal only; the other session (if any) stays. */
  const logout = useCallback(async () => {
    writeSession(portal, null);
    if (portal === "admin") await adminAuthApi.logout();
    else await playerAuthApi.logout();
  }, [portal]);

  const refresh = useCallback((u: User) => writeSession(portalForUser(u), { user: u }), []);

  const value = useMemo<AuthContextValue>(() => {
    const role: Role = user?.role ?? "guest";
    return {
      ready,
      portal,
      user,
      role,
      isAdmin: role === "admin" || role === "super_admin",
      isSuperAdmin: role === "super_admin",
      login,
      loginWithGoogle,
      logout,
      refresh,
    };
  }, [ready, portal, user, login, loginWithGoogle, logout, refresh]);

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
