import type { Metadata } from "next";
import { AdminGames } from "@/components/admin/AdminGames";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Games",
  description: "Manage the games GamesX Tournaments runs tournaments for.",
  openGraph: { title: "Games · Admin | GamesX Tournaments" },
  twitter: { title: "Games · Admin | GamesX Tournaments" },
};

export default function AdminGamesPage() {
  return (
    <AdminGuard>
      <AdminGames />
    </AdminGuard>
  );
}
