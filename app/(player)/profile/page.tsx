import type { Metadata } from "next";
import { Profile } from "@/components/player/Profile";
import { PlayerGuard } from "@/components/player/PlayerGuard";
import { staticMetadata } from "@/lib/seo/staticPage";

export const metadata: Metadata = staticMetadata({
  title: "Profile",
  description: "Manage your GamesX Tournaments profile and saved game IDs.",
  path: "/profile",
  noindex: true,
  nofollow: true,
});

export default function ProfilePage() {
  return (
    <PlayerGuard>
      <Profile />
    </PlayerGuard>
  );
}
