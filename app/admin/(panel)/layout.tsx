import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * Always renders `{children}` so Next.js can validate every admin page for instant navigation.
 * The auth check lives in each page via <AdminGuard>.
 */
export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
