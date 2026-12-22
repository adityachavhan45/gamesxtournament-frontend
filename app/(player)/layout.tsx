import type { ReactNode } from "react";
import { SiteShell } from "@/components/layout/SiteShell";

/** Always renders `{children}`; each player page guards itself with <PlayerGuard>. */
export default function PlayerLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
