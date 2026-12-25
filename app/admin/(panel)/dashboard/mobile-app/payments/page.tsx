import type { Metadata } from "next";
import { AppPayments } from "@/components/admin/AppPayments";
import { AdminGuard } from "@/components/admin/AdminGuard";

export const metadata: Metadata = {
  title: "App payments",
  description: "Payment methods and UPI payments of the mobile app.",
  openGraph: { title: "App payments · Admin | GamesX Tournaments" },
  twitter: { title: "App payments · Admin | GamesX Tournaments" },
};

export default function AppPaymentsPage() {
  return (
    <AdminGuard>
      <AppPayments />
    </AdminGuard>
  );
}
