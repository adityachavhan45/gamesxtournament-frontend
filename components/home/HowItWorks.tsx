import { IMAGES } from "@/lib/images";
import { Photo } from "@/components/ui/Photo";

export const STEPS = [
  { title: "Register for a lobby", text: "Pick a game, mode and time slot, then add your team name and in-game IDs. The entry fee, if any, is shown before you pay.", image: IMAGES.stepJoin },
  { title: "Get the room ID", text: "The room ID and password appear on the tournament page and your dashboard 15 minutes before start. Only registered teams can see them.", image: IMAGES.stepLobby },
  { title: "Play and check results", text: "Points are counted from the posted points system. The leaderboard goes up after the match, and prizes are credited once results are verified.", image: IMAGES.stepWin },
];

export function HowItWorks() {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {STEPS.map(({ title, text, image }, i) => (
        <li key={title} className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="relative">
            <Photo image={image} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-16/9" />
            <span className="absolute left-3 top-3 flex size-8 items-center justify-center rounded-full bg-bg/80 text-sm font-medium text-fg ring-1 ring-border backdrop-blur" aria-hidden>
              {i + 1}
            </span>
          </div>
          <div className="p-5">
            <h3 className="font-medium">
              <span className="sr-only">Step {i + 1}: </span>
              {title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
