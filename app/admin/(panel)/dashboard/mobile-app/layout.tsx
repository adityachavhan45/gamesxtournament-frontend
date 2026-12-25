import type { ReactNode } from "react";
import { AdminChannelProvider } from "@/components/admin/AdminChannel";

/** Everything under /admin/dashboard/mobile-app works on the mobile app's own data, never the website's. */
export default function MobileAppAdminLayout({ children }: { children: ReactNode }) {
  return <AdminChannelProvider channel="app">{children}</AdminChannelProvider>;
}
