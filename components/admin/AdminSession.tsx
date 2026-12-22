"use client";

import { useEffect, useState, type ReactNode } from "react";
import { adminAuthApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Id of the admin the backend last confirmed in this tab. The guard now lives in each page,
 * so this keeps page-to-page navigation instant instead of re-checking on every mount.
 */
let verifiedUserId: string | null = null;

/**
 * Confirms the admin session with the backend before showing the panel.
 * The browser copy of the user is only for display; the server's answer (incl. role) wins.
 */
export function AdminSession({ children }: { children: ReactNode }) {
  const { user, refresh, logout } = useAuth();
  const alreadyVerified = !!user && verifiedUserId === user.id;
  const [state, setState] = useState<"checking" | "ok" | "error">(() => (alreadyVerified ? "ok" : "checking"));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (alreadyVerified && attempt === 0) return;
    let cancelled = false;
    adminAuthApi
      .me()
      .then((u) => {
        if (cancelled) return;
        verifiedUserId = u.id;
        refresh(u);
        setState("ok");
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        verifiedUserId = null;
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) void logout();
        else setState("error");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- verify once per mount / retry
  }, [attempt]);

  if (state === "error") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center" role="alert">
        <p className="font-display text-xl font-semibold">Can&apos;t reach the server</p>
        <p className="text-sm text-muted">Make sure the backend is running, then try again.</p>
        <Button
          onClick={() => {
            setState("checking");
            setAttempt((n) => n + 1);
          }}
        >
          Retry
        </Button>
      </div>
    );
  }
  if (state === "checking") {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8" role="status" aria-label="Checking session">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  return <>{children}</>;
}
