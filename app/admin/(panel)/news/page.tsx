import type { Metadata } from "next";
import { AdminPosts } from "@/components/admin/AdminPosts";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "News",
  description: "Manage news posts.",
  openGraph: { title: "News · Admin | GamesX Tournaments" },
  twitter: { title: "News · Admin | GamesX Tournaments" },
};

export default function AdminNewsPage() {
  return (
    <AdminGuard>
      <AdminPosts type="news" />
    </AdminGuard>
  );
}
