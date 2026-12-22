import type { Tone } from "@/lib/types";

/** Static class maps per game tone (Tailwind needs literal class names). */
export const TONE_BAR: Record<Tone, string> = {
  primary: "bg-primary",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};



/** Solid, slightly muted fills for game monograms. */
export const TONE_BG: Record<Tone, string> = {
  primary: "bg-primary/80",
  accent: "bg-accent/70",
  success: "bg-success/70",
  warning: "bg-warning/70",
  danger: "bg-danger/75",
};
