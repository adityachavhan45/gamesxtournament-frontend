import type { Metadata } from "next";
import { AdminTournaments } from "@/components/admin/AdminTournaments";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Tournaments",
  description: "Manage tournaments on GamesX Tournaments.",
  openGraph: { title: "Tournaments · Admin | GamesX Tournaments" },
  twitter: { title: "Tournaments · Admin | GamesX Tournaments" },
};

export default function AdminTournamentsPage() {
  return (
    <AdminGuard>
      <AdminTournaments />
    </AdminGuard>
  );
}
