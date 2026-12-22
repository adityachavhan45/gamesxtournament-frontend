import type { Metadata } from "next";
import { AdminAccount } from "@/components/admin/AdminAccount";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "My account",
  description: "Change your admin password.",
  openGraph: { title: "My account · Admin | GamesX Tournaments" },
  twitter: { title: "My account · Admin | GamesX Tournaments" },
};

export default function AdminAccountPage() {
  return (
    <AdminGuard>
      <AdminAccount />
    </AdminGuard>
  );
}
