import type { Metadata } from "next";
import { AdminWithdrawals } from "@/components/admin/AdminWithdrawals";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "App withdrawals",
  description: "Player withdrawal requests.",
  openGraph: { title: "App withdrawals · Admin | GamesX Tournaments" },
  twitter: { title: "App withdrawals · Admin | GamesX Tournaments" },
};

export default function AppWithdrawalsPage() {
  return (
    <AdminGuard>
      <AdminWithdrawals />
    </AdminGuard>
  );
}
