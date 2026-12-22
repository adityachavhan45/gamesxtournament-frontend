"use client";

import type { ReactNode } from "react";
import { RequireAuth } from "@/components/layout/RequireAuth";
import { AdminSession } from "@/components/admin/AdminSession";

/**
 * Page-level guard for the admin panel.
 * Lives inside each page (not the layout) so the layout always renders `{children}`,
 * Next.js needs that to validate instant navigation (see instant-unrendered-segment).
 */
export function AdminGuard({ children }: { children: ReactNode }) {
  return (
    <RequireAuth roles={["admin", "super_admin"]}>
      <AdminSession>{children}</AdminSession>
    </RequireAuth>
  );
}
