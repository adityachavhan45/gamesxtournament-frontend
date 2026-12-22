import type { Metadata } from "next";
import { Suspense } from "react";
import { seo } from "@/lib/api";
import { EditGame } from "@/components/admin/GameEditor";
import { GameFormSkeleton } from "@/components/admin/GameForm";
import { AdminGuard } from "@/components/admin/AdminGuard";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return seo.gameIds().map((id) => ({ id }));
}

export const metadata: Metadata = {
  title: "Edit game",
  description: "Edit a game on GamesX Tournaments.",
  openGraph: { title: "Edit game · Admin | GamesX Tournaments" },
  twitter: { title: "Edit game · Admin | GamesX Tournaments" },
};

export default function EditGamePage({ params }: Props) {
  return (
    <AdminGuard>
      <Suspense fallback={<GameFormSkeleton />}>
        <EditGame params={params} />
      </Suspense>
    </AdminGuard>
  );
}
