import type { Metadata } from "next";
import { AdminTournaments } from "@/components/admin/AdminTournaments";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "App tournaments",
  description: "Manage tournaments on GamesX Tournaments.",
  openGraph: { title: "App tournaments · Admin | GamesX Tournaments" },
  twitter: { title: "App tournaments · Admin | GamesX Tournaments" },
};

export default function AppTournamentsPage() {
  return (
    <AdminGuard>
      <AdminTournaments />
    </AdminGuard>
  );
}
