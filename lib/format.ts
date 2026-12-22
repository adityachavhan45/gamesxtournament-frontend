import { formatDistanceToNow } from "date-fns";
import type { GamePlatform } from "./types";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatINR(amount: number): string {
  return `₹${inr.format(amount)}`;
}

export function formatNumber(n: number): string {
  return inr.format(n);
}

const istDateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const istDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatIST(iso: string): string {
  return `${istDateTime.format(new Date(iso))} IST`;
}

export function formatDateIST(iso: string): string {
  return istDate.format(new Date(iso));
}

export function teamSizeLabel(n: number): string {
  return ({ 1: "Solo", 2: "Duo", 3: "Trio", 4: "Squad" } as Record<number, string>)[n] ?? `${n}v${n}`;
}

export const PLATFORM_LABEL: Record<GamePlatform, string> = {
  mobile: "Mobile",
  pc: "PC",
  console: "Console",
  cross_platform: "Cross-platform",
};

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const IST_OFFSET_MS = 330 * 60_000;

/** ISO → "YYYY-MM-DDTHH:mm" (IST) for <input type="datetime-local">. */
export function toISTInput(iso: string): string {
  return new Date(new Date(iso).getTime() + IST_OFFSET_MS).toISOString().slice(0, 16);
}

/** "YYYY-MM-DDTHH:mm" interpreted as IST → ISO string. */
export function fromISTInput(value: string): string {
  return new Date(`${value}:00+05:30`).toISOString();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

/** "5 minutes ago", call only on the client after data has loaded. */
export function timeAgo(iso: string): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true });
}

/**
 * Centred card rows, at most 3 per row: 1 per row on phones, 2 on tablets, 3 on desktop.
 * The container is capped so a 4th card can never fit; 1 or 2 cards stay centred.
 * Put the class on the list; its direct children are the cards.
 */
export const CARD_ROW =
  "mx-auto flex max-w-5xl flex-wrap justify-center gap-4 *:w-full *:max-w-sm sm:*:w-[calc(50%-0.5rem)] lg:*:w-[calc(33.333%-0.6667rem)]";

/** Smaller centred tiles for the home page game picker: 2 per row on phones, 3 from tablets up. */
export const GAME_TILE_ROW =
  "mx-auto flex max-w-3xl flex-wrap justify-center gap-3 *:w-[calc(50%-0.375rem)] sm:gap-4 sm:*:w-[calc(33.333%-0.6667rem)]";
