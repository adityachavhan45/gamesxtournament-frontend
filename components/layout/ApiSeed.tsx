import type { ReactNode } from "react";
import { ApiSeedProvider } from "@/hooks/useApi";
import { getApiSeed, type SeedSpec } from "@/lib/server/apiSeed";

/** Server component: sends the listed API data with the page, so the components below render it at once. */
export async function ApiSeed({ specs, children }: { specs: readonly SeedSpec[]; children: ReactNode }) {
  const data = specs.length ? await getApiSeed(specs) : {};
  return <ApiSeedProvider data={data}>{children}</ApiSeedProvider>;
}
