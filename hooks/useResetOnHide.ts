"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Pages stay mounted (Activity) on navigation. Runs `reset` when the
 * page is hidden/unmounted so transient UI (modals, menus) closes.
 */
export function useResetOnHide(reset: () => void) {
  const ref = useRef(reset);
  useLayoutEffect(() => {
    ref.current = reset;
  });
  useLayoutEffect(() => {
    return () => ref.current();
  }, []);
}
