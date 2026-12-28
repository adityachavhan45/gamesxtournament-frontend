"use client";

import { tournamentsApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { cacheKeys } from "@/lib/api/cacheKeys";
import { formatNumber } from "@/lib/format";
import { Skeleton } from "@/components/ui/Skeleton";

function compactINR(n: number) {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(1)} Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(1)} L`;
  return `₹${formatNumber(n)}`;
}

export function StatsStrip() {
  const { data } = useApi(() => tournamentsApi.publicStats(), "public-stats", { cacheKey: cacheKeys.stats() });
  // Real numbers only, and only once they're big enough to mean something, "0+ players" hurts more than it helps.
  const items = data
    ? [
        data.prizesDistributed >= 10_000 && { label: "Prize money paid out", value: compactINR(data.prizesDistributed) },
        data.tournamentsHosted >= 25 && { label: "Tournaments hosted", value: formatNumber(data.tournamentsHosted) },
        data.playersRegistered >= 100 && { label: "Registered players", value: formatNumber(data.playersRegistered) },
        data.gamesSupported >= 3 && { label: "Games", value: String(data.gamesSupported) },
      ].filter((x): x is { label: string; value: string } => Boolean(x))
    : null;
  if (items && items.length < 2) return null;
  return (
    <section aria-label="Platform statistics" className="border-b border-border">
      <dl className={`mx-auto grid max-w-6xl grid-cols-2 px-4 ${items?.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        {(items ?? Array.from({ length: 4 }, () => null)).map((item, i) => (
          <div key={i} className="border-border py-6 odd:pr-4 even:border-l even:pl-4 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0">
            {item ? (
              <>
                <dd className="font-display text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{item.value}</dd>
                <dt className="mt-1 text-sm text-muted">{item.label}</dt>
              </>
            ) : (
              <>
                <Skeleton className="h-8 w-24" />
                <Skeleton className="mt-2 h-4 w-32" />
              </>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
