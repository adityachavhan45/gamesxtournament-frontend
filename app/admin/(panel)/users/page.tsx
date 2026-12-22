import type { Metadata } from "next";
import { AdminUsers } from "@/components/admin/AdminUsers";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Users",
  description: "Manage GamesX Tournaments users.",
  openGraph: { title: "Users · Admin | GamesX Tournaments" },
  twitter: { title: "Users · Admin | GamesX Tournaments" },
};

export default function AdminUsersPage() {
  return (
    <AdminGuard>
      <AdminUsers />
    </AdminGuard>
  );
}
