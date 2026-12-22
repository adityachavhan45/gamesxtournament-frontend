import type { Game, GamePlatform, Post, PostType, Tone } from "./types";

/**
 * Every photo on the site, in one place. All are from Unsplash (free Unsplash License, no attribution
 * required). To use your own photos: put them in /public/images and change `src` to "/images/<file>.jpg".
 */
export interface SiteImage {
  src: string;
  alt: string;
  /** Shown instead if `src` fails to load (e.g. the file was deleted from Cloudinary). */
  fallback?: SiteImage;
}

// Pre-sized at the CDN so the Next image optimizer never fetches multi-MB originals.
const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1920&q=80`;

export const IMAGES = {
  heroHome: { src: u("1542751371-adc38448a05e"), alt: "Player in a gaming chair competing at a lit-up esports venue" },
  tournaments: { src: u("1558008258-7ff8888b42b0"), alt: "Teams competing side by side at a LAN tournament" },
  blog: { src: u("1636487658582-96efd1693bcb"), alt: "Player at a desktop setup lit in purple" },
  news: { src: u("1783979384797-7a5d2ad23fc8"), alt: "Esports broadcast stage with large screens and lighting" },
  about: { src: u("1758410473735-c76baff30a79"), alt: "Players competing together in a dimly lit gaming room" },
  contact: { src: u("1758874383909-9b46bfb2dc65"), alt: "Player wearing headphones playing a game on a smartphone" },
  legal: { src: u("1633545505446-586bf83717f0"), alt: "Rows of gaming PCs in a tournament hall" },
  auth: { src: u("1633545495735-25df17fb9f31"), alt: "Gaming arena with rows of desks and chairs under neon light" },
  dashboard: { src: u("1534423861386-85a16f5d13fd"), alt: "Player wearing a headset focused on a shooter game" },
  stadium: { src: u("1780766382547-a0ffa16bd32d"), alt: "Dark stadium filled with a crowd under bright lights" },
  stepJoin: { src: u("1639656333400-ee5240f757a0"), alt: "Hands holding a phone with a game open" },
  stepLobby: { src: u("1548003693-b55d51032288"), alt: "Two players focused on their monitors during a match" },
  stepWin: { src: u("1548686304-5c3be888a00b"), alt: "Players competing on PCs at an event" },
  trust: { src: u("1758876021603-b7e72832ed79"), alt: "Player with headphones playing a mobile game" },
} satisfies Record<string, SiteImage>;

/** Photo per game platform (used for game tiles and tournament covers). */
export const PLATFORM_IMAGE: Record<GamePlatform, SiteImage> = {
  mobile: { src: u("1639656333010-b6a054423b63"), alt: "Mobile game being played on a smartphone" },
  pc: { src: u("1636036769389-343bb250f013"), alt: "PC gaming setup with keyboard, mouse and headphones" },
  console: { src: u("1580234811497-9df7fd2f357e"), alt: "Game controller" },
  cross_platform: { src: u("1762769152062-9581ad081c4c"), alt: "Hands holding a smartphone playing a game" },
};

/** A game's own cover image if an admin set one, otherwise the photo for its platform. */
export function gameImage(game?: Pick<Game, "name" | "platform" | "image"> | null): SiteImage {
  const platform = PLATFORM_IMAGE[game?.platform ?? "mobile"];
  return game?.image ? { src: game.image, alt: game.name, fallback: platform } : platform;
}

/** A tournament's feature image, else its game's image, else the platform photo. */
export function tournamentImage(t: { image?: string; title: string } | null | undefined, game?: Pick<Game, "name" | "platform" | "image"> | null): SiteImage {
  const cover = gameImage(game);
  return t?.image ? { src: t.image, alt: t.title, fallback: cover } : cover;
}

/** Default cover when a post has no image of its own. */
export const POST_DEFAULT_IMAGE: Record<PostType, SiteImage> = {
  blog: { src: u("1780766382547-a0ffa16bd32d"), alt: "Esports players at a tournament" },
  news: { src: u("1783979384797-7a5d2ad23fc8"), alt: "Esports broadcast stage with large screens and lighting" },
};

/** A post's own cover image, else the default for its type. */
export function postImage(p: Pick<Post, "type" | "title" | "image">): SiteImage {
  const cover = POST_DEFAULT_IMAGE[p.type];
  return p.image ? { src: p.image, alt: p.title, fallback: cover } : cover;
}

/** Blog/news cover photo per post cover tone. */
export const COVER_IMAGE: Record<Tone, SiteImage> = {
  primary: { src: u("1780766382547-a0ffa16bd32d"), alt: "" },
  accent: { src: u("1783979384797-7a5d2ad23fc8"), alt: "" },
  success: { src: u("1548003693-b55d51032288"), alt: "" },
  warning: { src: u("1758410473735-c76baff30a79"), alt: "" },
  danger: { src: u("1633545505446-586bf83717f0"), alt: "" },
};
