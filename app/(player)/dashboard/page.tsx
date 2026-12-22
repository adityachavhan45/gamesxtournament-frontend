import type { Metadata } from "next";
import { Dashboard } from "@/components/player/Dashboard";
import { PlayerGuard } from "@/components/player/PlayerGuard";
import { staticMetadata } from "@/lib/seo/staticPage";

export const metadata: Metadata = staticMetadata({
  title: "My matches",
  description: "Your upcoming, live and completed tournaments and wallet transactions on GamesX Tournaments.",
  path: "/dashboard",
  noindex: true,
  nofollow: true,
});

export default function DashboardPage() {
  return (
    <PlayerGuard>
      <Dashboard />
    </PlayerGuard>
  );
}
