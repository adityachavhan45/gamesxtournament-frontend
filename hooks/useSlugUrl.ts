"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Admin pages opened by an old numeric link (or an outdated slug) switch to `path`, the record's slug URL. Keeps ?query and #hash. */
export function useSlugUrl(path: string | undefined) {
  const router = useRouter();
  useEffect(() => {
    if (path && window.location.pathname !== path) router.replace(path + window.location.search + window.location.hash, { scroll: false });
  }, [path, router]);
}
