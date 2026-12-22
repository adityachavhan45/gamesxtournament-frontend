"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Gamepad2, Trash2 } from "lucide-react";
import Link from "next/link";
import { adminApi } from "@/lib/api";
import { describeCleanup } from "@/lib/api/admin";
import { useApi } from "@/hooks/useApi";
import { invalidateGames } from "@/hooks/useGames";
import type { Game } from "@/lib/types";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";
import { GameForm, GameFormSkeleton } from "./GameForm";
import { useSlugUrl } from "@/hooks/useSlugUrl";
import { adminGamePath } from "@/lib/paths";

function BackLink() {
  return (
    <Link href="/admin/games" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
      <ChevronLeft className="size-4" aria-hidden /> All games
    </Link>
  );
}

export function NewGame() {
  return (
    <>
      <BackLink />
      <AdminPageHeader title="Add game" description="Add a game you want to run tournaments for." />
      <GameForm />
    </>
  );
}

/** Delete button + confirmation. Deleting is blocked while tournaments use the game. */
export function DeleteGameButton({
  game,
  size = "md",
  iconOnly,
  onDeleted,
}: {
  game: Game & { tournamentCount: number };
  size?: "sm" | "md";
  iconOnly?: boolean;
  onDeleted: () => void;
}) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const inUse = game.tournamentCount > 0;
  return (
    <>
      <Button
        variant={iconOnly ? "ghost" : "danger"}
        size={size}
        icon={iconOnly ? undefined : <Trash2 className="size-4" />}
        aria-label={iconOnly ? `Delete ${game.name}` : undefined}
        className={iconOnly ? "text-danger hover:text-danger" : undefined}
        onClick={() => setOpen(true)}
      >
        {iconOnly ? <Trash2 className="size-4" aria-hidden /> : "Delete game"}
      </Button>
      {inUse ? (
        <ConfirmDialog
          open={open}
          title="Can't delete this game yet"
          description={
            <>
              <strong className="text-fg">{game.name}</strong> is used by {game.tournamentCount} tournament{game.tournamentCount === 1 ? "" : "s"}. Delete those tournaments first, or switch the game off to hide it from players.
            </>
          }
          confirmLabel="OK"
          tone="primary"
          onConfirm={async () => {}}
          onClose={() => setOpen(false)}
        />
      ) : (
        <ConfirmDialog
          open={open}
          title={`Delete ${game.name}?`}
          description="This removes the game permanently, and deletes its cover image and the images in its description from Cloudinary. It can't be undone."
          confirmLabel="Delete game"
          onConfirm={async () => {
            try {
              const images = await adminApi.deleteGame(game.id);
              invalidateGames();
              if (images?.failed) toast.error(`${game.name} deleted`, describeCleanup(images));
              else toast.success("Game deleted", describeCleanup(images) ?? game.name);
              onDeleted();
            } catch (e) {
              toast.error("Couldn't delete game", e instanceof Error ? e.message : undefined);
            }
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function EditGame({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, initialLoading } = useApi(() => adminApi.getGame(id), `edit-game:${id}`);
  useSlugUrl(data ? adminGamePath(data) : undefined);

  if (initialLoading) return <GameFormSkeleton />;
  if (!data)
    return (
      <EmptyState icon={<Gamepad2 className="size-6" />} title="Game not found" description="It may have been deleted." action={<LinkButton href="/admin/games">Back to games</LinkButton>} />
    );

  return (
    <>
      <BackLink />
      <AdminPageHeader
        title="Edit game"
        description={data.name}
        action={<DeleteGameButton game={data} onDeleted={() => router.push("/admin/games")} />}
      />
      <GameForm key={data.id} game={data} />
    </>
  );
}
