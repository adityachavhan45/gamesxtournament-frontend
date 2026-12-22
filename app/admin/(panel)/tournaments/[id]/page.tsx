import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { ManageTournament, ManageTournamentSkeleton } from "@/components/admin/ManageTournament";
import { AdminGuard } from "@/components/admin/AdminGuard";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return seo.tournamentIds().map((id) => ({ id }));
}

/** Static: reading params here blocks the prerender (Cache Components). The page itself shows the tournament's name. */
export const metadata: Metadata = {
  title: "Manage tournament",
  description: "Registrations, room details and results.",
  openGraph: { title: "Manage tournament · Admin | GamesX Tournaments" },
  twitter: { title: "Manage tournament · Admin | GamesX Tournaments" },
};

export default function ManageTournamentPage({ params }: Props) {
  return (
    <AdminGuard>
      <Suspense fallback={<ManageTournamentSkeleton />}>
        <ManageTournament params={params} />
      </Suspense>
    </AdminGuard>
  );
}
