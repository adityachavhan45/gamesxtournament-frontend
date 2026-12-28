"use client";

import { useEffect, useState } from "react";

const KEY = "gx-error-reload";
/** Don't reload again if the last automatic reload was this recent (the error is then a real one). */
const WINDOW_MS = 30_000;

/**
 * After a new deploy, a tab that still runs the previous build's JavaScript can crash on its next navigation
 * (e.g. "(0 , t.f) is not a function", "Loading chunk … failed"). A full reload fetches the current build and fixes it.
 * Browser-side errors (no `digest`) reload the page once; if it fails again right after, the error screen shows.
 * Returns true while that reload is happening, so the caller can show a loader instead of the error.
 */
export function useReloadOnce(error: Error & { digest?: string }): boolean {
  const [reloading] = useState(() => shouldReload(error));
  useEffect(() => {
    if (!reloading) return;
    sessionStorage.setItem(KEY, String(Date.now()));
    window.location.reload();
  }, [reloading]);
  return reloading;
}

function shouldReload(error: Error & { digest?: string }): boolean {
  if (typeof window === "undefined" || error.digest) return false;
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    return Date.now() - last > WINDOW_MS;
  } catch {
    // Storage blocked: without it a reload loop can't be ruled out, so show the error.
    return false;
  }
}
