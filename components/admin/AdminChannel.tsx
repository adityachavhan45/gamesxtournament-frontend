"use client";

import { createContext, useContext, type ReactNode } from "react";
import { adminApi, type AdminChannelApi } from "@/lib/api";
import { adminBase, adminTournamentPath } from "@/lib/paths";
import type { Channel, Tournament } from "@/lib/types";

interface AdminChannelValue {
  channel: Channel;
  isApp: boolean;
  /** Tournament, wallet and withdrawal calls for this channel only. */
  api: AdminChannelApi;
  /** Start of this channel's admin URLs, e.g. `${base}/tournaments`. */
  base: string;
  tournamentPath: (t: Pick<Tournament, "id" | "slug">) => string;
}

const make = (channel: Channel): AdminChannelValue => ({
  channel,
  isApp: channel === "app",
  api: adminApi.channelApi(channel),
  base: adminBase(channel),
  tournamentPath: (t) => adminTournamentPath(t, channel),
});

const VALUES: Record<Channel, AdminChannelValue> = { website: make("website"), app: make("app") };
const AdminChannelContext = createContext<AdminChannelValue>(VALUES.website);

/** Admin pages inside it work on that channel's data. Without it: the website. */
export function AdminChannelProvider({ channel, children }: { channel: Channel; children: ReactNode }) {
  return <AdminChannelContext.Provider value={VALUES[channel]}>{children}</AdminChannelContext.Provider>;
}

export const useAdminChannel = () => useContext(AdminChannelContext);
