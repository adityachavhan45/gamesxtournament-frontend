import { z } from "zod";

export const ignSchema = z
  .string()
  .trim()
  .min(3, "In-game name must be at least 3 characters")
  .max(24, "In-game name must be at most 24 characters");

/** Game IDs differ per game (numeric UID, Riot ID "Name#TAG", player tag…), so validate loosely. */
export const uidSchema = z
  .string()
  .trim()
  .min(3, "Game ID must be at least 3 characters")
  .max(40, "Game ID is too long")
  .regex(/^[\p{L}\p{N}#_\-. ]+$/u, "Game ID contains invalid characters");

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

export const emailSchema = z.string().trim().min(1, "Email is required").email("Enter a valid email address");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/\d/, "Include at least one number");

export const nameSchema = z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name is too long");

export function joinSchema(playerCount: number) {
  return z
    .object({
      teamName: z.string().trim().min(3, "Team name must be at least 3 characters").max(24, "Team name must be at most 24 characters"),
      players: z.array(z.object({ ign: ignSchema, uid: uidSchema })).length(playerCount, `Exactly ${playerCount} player(s) required`),
    })
    .superRefine((val, ctx) => {
      const seen = new Map<string, number>();
      val.players.forEach((p, i) => {
        const prev = seen.get(p.uid.toLowerCase());
        if (prev !== undefined) {
          ctx.addIssue({ code: "custom", message: "Duplicate game ID in team", path: ["players", i, "uid"] });
        }
        seen.set(p.uid.toLowerCase(), i);
      });
    });
}

export type JoinFormValues = z.infer<ReturnType<typeof joinSchema>>;

/** SEO block used by the game and tournament forms (limits match the backend). */
export const seoFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => !v || (v.length >= 3 && v.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)), "3–80 characters: lowercase letters, numbers and single hyphens")
    .refine((v) => !/^\d+$/.test(v), "Slug can't be only numbers"),
  metaTitle: z.string().trim().max(70, "Keep it under 70 characters"),
  metaDescription: z.string().trim().max(170, "Keep it under 170 characters"),
  focusKeyword: z.string().trim().max(60, "Keep it under 60 characters"),
  noindex: z.boolean(),
});
export type SeoFormValues = z.infer<typeof seoFormSchema>;
