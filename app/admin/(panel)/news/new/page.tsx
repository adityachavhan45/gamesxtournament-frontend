import type { Metadata } from "next";
import { NewPost } from "@/components/admin/PostEditor";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "New news post",
  description: "Write a new news post.",
  openGraph: { title: "New news post · Admin | GamesX Tournaments" },
  twitter: { title: "New news post · Admin | GamesX Tournaments" },
};

export default function NewNewsPostPage() {
  return (
    <AdminGuard>
      <NewPost type="news" />
    </AdminGuard>
  );
}
