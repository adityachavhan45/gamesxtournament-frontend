import type { Metadata } from "next";
import { AppDownload } from "@/components/admin/AppDownload";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "App download",
  description: "Upload the Android APK that players download from the website.",
  openGraph: { title: "App download · Admin | GamesX Tournaments" },
  twitter: { title: "App download · Admin | GamesX Tournaments" },
};

export default function AppDownloadPage() {
  return (
    <AdminGuard>
      <AppDownload />
    </AdminGuard>
  );
}
