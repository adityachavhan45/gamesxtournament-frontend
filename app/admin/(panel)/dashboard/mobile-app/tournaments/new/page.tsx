import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { TournamentForm } from "@/components/admin/TournamentForm";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "New app tournament",
  description: "Create a tournament on GamesX Tournaments.",
  openGraph: { title: "New app tournament · Admin | GamesX Tournaments" },
  twitter: { title: "New app tournament · Admin | GamesX Tournaments" },
};

export default function NewAppTournamentPage() {
  return (
    <AdminGuard>
      <AdminPageHeader title="New tournament" description="All times are in IST." />
      <TournamentForm />
    </AdminGuard>
  );
}
