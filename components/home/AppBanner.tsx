import { Bell, Download, Smartphone, Wallet } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";

const POINTS = [
  { icon: Bell, text: "Room ID and password right on your phone" },
  { icon: Wallet, text: "Add money, join and track winnings in one place" },
  { icon: Smartphone, text: "Same account as the website" },
];

/** Home page: points players to the Android app on /download. */
export function AppBanner() {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-medium text-primary">Android app</p>
        <h3 className="mt-1 font-display text-xl font-semibold sm:text-2xl">Play faster with the gamesxtournament app</h3>
        <ul className="mt-4 space-y-2 text-sm text-muted">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="size-4 shrink-0 text-primary" aria-hidden /> {text}
            </li>
          ))}
        </ul>
      </div>
      <LinkButton href="/download" size="lg" className="shrink-0 gap-2">
        <Download className="size-5" aria-hidden /> Download App
      </LinkButton>
    </div>
  );
}
