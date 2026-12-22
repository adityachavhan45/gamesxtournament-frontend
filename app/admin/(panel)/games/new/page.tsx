import type { Metadata } from "next";
import { NewGame } from "@/components/admin/GameEditor";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Add game",
  description: "Add a game to GamesX Tournaments.",
  openGraph: { title: "Add game · Admin | GamesX Tournaments" },
  twitter: { title: "Add game · Admin | GamesX Tournaments" },
};

export default function NewGamePage() {
  return (
    <AdminGuard>
      <NewGame />
    </AdminGuard>
  );
}
