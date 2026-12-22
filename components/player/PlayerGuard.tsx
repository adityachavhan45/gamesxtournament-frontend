"use client";

import { useEffect, type ReactNode } from "react";
import { RequireAuth } from "@/components/layout/RequireAuth";
import { ApiError, playerAuthApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";

/** Id of the player the backend last confirmed in this tab, so navigation doesn't re-check every page. */
let verifiedPlayerId: string | null = null;

/**
 * Confirms the player's cookie session with the backend (`players` table) and refreshes the display copy.
 * Logged out or banned on the server → logged out here too.
 */
function PlayerSession({ children }: { children: ReactNode }) {
  const { user, refresh, logout } = useAuth();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId || verifiedPlayerId === userId) return;
    let cancelled = false;
    playerAuthApi
      .me()
      .then((u) => {
        if (cancelled) return;
        verifiedPlayerId = u.id;
        refresh(u);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        verifiedPlayerId = null;
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) void logout();
      });
    return () => {
      cancelled = true;
    };
  }, [userId, refresh, logout]);

  return <>{children}</>;
}

/** Page-level guard for player pages (kept out of the layout so it always renders `{children}`). */
export function PlayerGuard({ children }: { children: ReactNode }) {
  return (
    <RequireAuth roles={["player"]}>
      <PlayerSession>{children}</PlayerSession>
    </RequireAuth>
  );
}
