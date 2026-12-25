"use client";

import { use } from "react";
import { useApi } from "@/hooks/useApi";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAdminChannel } from "./AdminChannel";
import { AdminPageHeader } from "./AdminShell";
import { ManageTournamentSkeleton } from "./ManageTournament";
import { TournamentForm } from "./TournamentForm";
import { useSlugUrl } from "@/hooks/useSlugUrl";

export function EditTournament({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { api, base, tournamentPath } = useAdminChannel();
  const { data, initialLoading } = useApi(() => api.getTournament(id), `edit:${id}`);
  useSlugUrl(data ? `${tournamentPath(data)}/edit` : undefined);
  if (initialLoading) return <ManageTournamentSkeleton />;
  if (!data) return <EmptyState title="Tournament not found" action={<LinkButton href={`${base}/tournaments`}>Back</LinkButton>} />;
  return (
    <>
      <AdminPageHeader title="Edit tournament" description={data.title} />
      <TournamentForm tournament={data} />
    </>
  );
}
