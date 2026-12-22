import type { Metadata } from "next";
import { AdminAdmins } from "@/components/admin/AdminAdmins";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "Admins",
  description: "Manage admin accounts.",
  openGraph: { title: "Admins · Admin | GamesX Tournaments" },
  twitter: { title: "Admins · Admin | GamesX Tournaments" },
};

export default function AdminAdminsPage() {
  return (
    <AdminGuard>
      <AdminAdmins />
    </AdminGuard>
  );
}
