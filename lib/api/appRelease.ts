import { api, orNull } from "./http";

/** The newest Android APK (uploaded from the admin panel, served from Cloudflare R2). */
export interface LatestAppRelease {
  version: string;
  url: string;
  size: number;
  notes: string;
  publishedAt: string;
}

export async function latestAppRelease(): Promise<LatestAppRelease | null> {
  // An older backend without this route answers 404: show "coming soon" instead of an error.
  const res = await orNull(api<{ latest: LatestAppRelease | null }>("/app-release"));
  return res?.latest ?? null;
}
