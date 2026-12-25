import type { Metadata } from "next";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "App players",
  description: "Players and their mobile app wallets.",
  openGraph: { title: "App players · Admin | GamesX Tournaments" },
  twitter: { title: "App players · Admin | GamesX Tournaments" },
};

export default function AppPlayersPage() {
  return (
    <AdminGuard>
      <AdminUsers />
    </AdminGuard>
  );
}
