import type { Metadata } from "next";
import { AdminWithdrawals } from "@/components/admin/AdminWithdrawals";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Withdrawals",
  description: "Player withdrawal requests.",
  openGraph: { title: "Withdrawals · Admin | GamesX Tournaments" },
  twitter: { title: "Withdrawals · Admin | GamesX Tournaments" },
};

export default function AdminWithdrawalsPage() {
  return (
    <AdminGuard>
      <AdminWithdrawals />
    </AdminGuard>
  );
}
