import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { EditTournament } from "@/components/admin/EditTournament";
import { ManageTournamentSkeleton } from "@/components/admin/ManageTournament";
import { AdminGuard } from "@/components/admin/AdminGuard";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return seo.tournamentIds().map((id) => ({ id }));
}

/** Static: reading params here blocks the prerender (Cache Components). The page itself shows the tournament's name. */
export const metadata: Metadata = {
  title: "Edit app tournament",
  description: "Edit tournament details.",
  openGraph: { title: "Edit app tournament · Admin | GamesX Tournaments" },
  twitter: { title: "Edit app tournament · Admin | GamesX Tournaments" },
};

export default function EditAppTournamentPage({ params }: Props) {
  return (
    <AdminGuard>
      <Suspense fallback={<ManageTournamentSkeleton />}>
        <EditTournament params={params} />
      </Suspense>
    </AdminGuard>
  );
}
