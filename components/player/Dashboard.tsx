"use client";

import { useState } from "react";
import { Photo } from "@/components/ui/Photo";
import { IMAGES } from "@/lib/images";
import { CalendarClock, Radio, Trophy } from "lucide-react";
import { userApi } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useAuth } from "@/lib/auth";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";
import { LinkButton } from "@/components/ui/Button";
import { MatchCard } from "./MatchCard";
import { TransactionsList } from "./TransactionsList";
import { WalletCard } from "@/components/wallet/WalletCard";

type Tab = "upcoming" | "live" | "completed" | "transactions";

export function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [txKey, setTxKey] = useState(0);
  const { data, initialLoading } = useApi(() => userApi.myRegistrations(), `mine:${user?.id}`, { cacheKey: user ? `mine:${user.id}` : undefined });

  const groups = {
    upcoming: data?.filter((d) => d.tournament.status === "upcoming") ?? [],
    live: data?.filter((d) => d.tournament.status === "live") ?? [],
    completed: (data?.filter((d) => d.tournament.status === "completed" || d.tournament.status === "cancelled") ?? []).reverse(),
  };

  const empty = {
    upcoming: { icon: <CalendarClock className="size-6" />, title: "No upcoming matches", description: "Join a tournament to see it here." },
    live: { icon: <Radio className="size-6" />, title: "Nothing live right now", description: "Your live matches appear here with room details." },
    completed: { icon: <Trophy className="size-6" />, title: "No completed matches yet", description: "Results and prizes show up after your first match." },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <header className="relative isolate overflow-hidden rounded-2xl border border-border px-5 pb-6 pt-16 sm:px-7 sm:pt-20">
        <Photo image={IMAGES.dashboard} sizes="(min-width: 896px) 56rem, 100vw" eager decorative className="absolute inset-0 -z-10" imgClassName="opacity-60" />
        <span className="absolute inset-0 -z-10 bg-linear-to-t from-bg via-bg/70 to-bg/10" aria-hidden />
        <h1 className="font-display text-3xl font-semibold tracking-tight">My matches</h1>
        <p className="mt-1 text-sm text-fg/80">Hi {user?.name.split(" ")[0]}, here&apos;s everything you&apos;ve joined.</p>
      </header>
      <WalletCard showHistory={false} className="mt-6" onChange={() => setTxKey((k) => k + 1)} />
      <Tabs
        className="mt-6"
        label="My matches"
        value={tab}
        onChange={(v) => setTab(v as Tab)}
        items={[
          { value: "upcoming", label: "Upcoming", count: data ? groups.upcoming.length : undefined },
          { value: "live", label: "Live", count: data ? groups.live.length : undefined },
          { value: "completed", label: "Completed", count: data ? groups.completed.length : undefined },
          { value: "transactions", label: "Transactions" },
        ]}
      />
      <TabPanel>
        {tab === "transactions" ? (
          <TransactionsList refreshKey={txKey} />
        ) : initialLoading ? (
          <SkeletonList count={3} className="space-y-3" itemClassName="h-40" />
        ) : groups[tab].length === 0 ? (
          <EmptyState {...empty[tab]} action={<LinkButton href="/tournaments">Browse tournaments</LinkButton>} />
        ) : (
          <div className="space-y-3">
            {groups[tab].map((item) => (
              <MatchCard key={item.registration.id} item={item} showRoom={tab !== "completed"} showResult={tab === "completed"} />
            ))}
          </div>
        )}
      </TabPanel>
    </div>
  );
}
