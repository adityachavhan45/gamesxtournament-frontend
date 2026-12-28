import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { BottomNav } from "./BottomNav";
import { ApiSeed } from "./ApiSeed";
import { cacheKeys } from "@/lib/api/cacheKeys";
import type { SeedSpec } from "@/lib/server/apiSeed";

/** Game names/images are used on almost every page (cards, badges), so the list comes with the page. */
const SHELL_SEED: readonly SeedSpec[] = [[cacheKeys.games(true), "games"]];

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <ApiSeed specs={SHELL_SEED}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-fg">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <BottomNav />
    </ApiSeed>
  );
}
