import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Mobile app",
  description: "Mobile app tournaments, wallets and payments.",
  openGraph: { title: "Mobile app · Admin | GamesX Tournaments" },
  twitter: { title: "Mobile app · Admin | GamesX Tournaments" },
};

export default function MobileAppHome() {
  return (
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  );
}
