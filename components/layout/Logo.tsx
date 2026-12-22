import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/format";

/** Brand mark: the GamesX trophy logo (public/gamesxtournament.webp), resized by next/image. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <Image
      src="/gamesxtournament.webp"
      alt=""
      width={80}
      height={80}
      loading="eager"
      className={cn("shrink-0 rounded-xl object-cover", className)}
      aria-hidden
    />
  );
}

/** Site logo linking home. `markOnly` shows just the trophy image (header); the name stays for screen readers. */
export function Logo({ markOnly = false }: { markOnly?: boolean }) {
  if (markOnly) {
    return (
      <Link href="/" className="flex items-center rounded-md" aria-label="GamesX Tournament home">
        <LogoMark className="size-14" />
      </Link>
    );
  }
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-md" aria-label="GamesX Tournament home">
      <LogoMark />
      <span className="whitespace-nowrap font-display text-base font-semibold leading-tight tracking-tight sm:text-lg">
        GamesX <span className="text-muted max-[359px]:sr-only">Tournaments</span>
      </span>
    </Link>
  );
}
