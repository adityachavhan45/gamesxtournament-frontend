import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "GamesX Tournaments admin dashboard.",
  openGraph: { title: "Admin dashboard | GamesX Tournaments" },
  twitter: { title: "Admin dashboard | GamesX Tournaments" },
};

export default function AdminHome() {
  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );
}
