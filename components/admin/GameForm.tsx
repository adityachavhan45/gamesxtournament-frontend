"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { adminApi } from "@/lib/api";
import { invalidateGames } from "@/hooks/useGames";
import { PLATFORM_LABEL, teamSizeLabel } from "@/lib/format";
import { PLATFORM_IMAGE } from "@/lib/images";
import type { Game, GameInput, GamePlatform, Tone } from "@/lib/types";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { ImageField, IMAGE_VALUE_RE } from "./ImageField";
import { EMPTY_SEO, htmlToText, SeoFields } from "./SeoFields";
import { seoFormSchema } from "@/lib/validation";
import { defaultGameDescription } from "@/lib/seoDefaults";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";
import { isEmptyRichText, RichTextEditor } from "@/components/ui/RichTextEditor";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

const PLATFORMS: GamePlatform[] = ["mobile", "pc", "console", "cross_platform"];
const TONES: Tone[] = ["primary", "accent", "success", "warning", "danger"];
const SIZES = [1, 2, 3, 4, 5, 6, 8, 10];

const schema = z.object({
  id: z.string().trim().regex(/^[a-z0-9]{2,20}$/, "2–20 lowercase letters or numbers (used in URLs)"),
  name: z.string().trim().min(2, "Name is required").max(60, "Name is too long"),
  shortName: z.string().trim().min(2, "Short name is required").max(16, "Keep it under 16 characters"),
  platform: z.enum(PLATFORMS, { message: "Choose a platform" }),
  tone: z.enum(TONES, { message: "Choose a colour" }),
  teamSizes: z.array(z.string()).min(1, "Select at least one team size"),
  maps: z.string().trim().min(2, "Add at least one map or mode"),
  uidLabel: z.string().trim().min(2, "Label is required").max(30, "Too long"),
  uidPlaceholder: z.string().trim().max(40, "Too long"),
  image: z
    .string()
    .trim()
    .refine((v) => !v || IMAGE_VALUE_RE.test(v), "Enter a full image URL starting with https://"),
  description: z.string().max(2_500_000, "Description is too long. Use fewer or smaller images"),
  active: z.boolean(),
  seo: seoFormSchema,
});
type Values = z.infer<typeof schema>;

function toValues(g?: Game): Values {
  return {
    id: g?.id ?? "",
    name: g?.name ?? "",
    shortName: g?.shortName ?? "",
    platform: g?.platform ?? "mobile",
    tone: g?.tone ?? "primary",
    teamSizes: (g?.teamSizes ?? [1]).map(String),
    maps: (g?.maps ?? []).join("\n"),
    uidLabel: g?.uidLabel ?? "Player ID",
    uidPlaceholder: g?.uidPlaceholder ?? "",
    image: g?.image ?? "",
    description: g?.description ?? "",
    active: g?.active ?? true,
    seo: g?.seo ? { ...EMPTY_SEO, ...g.seo, slug: g.slug ?? "" } : EMPTY_SEO,
  };
}

export function GameForm({ game }: { game?: Game }) {
  const toast = useToast();
  const router = useRouter();
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(game) });
  const [image, name, platform, seo, description, teamSizes] = useWatch({ control, name: ["image", "name", "platform", "seo", "description", "teamSizes"] });

  async function onSubmit(v: Values) {
    const input: GameInput = {
      ...v,
      image: v.image || undefined,
      description: isEmptyRichText(v.description) ? undefined : v.description,
      teamSizes: v.teamSizes.map(Number),
      maps: v.maps.split(/[\n,]/).map((m) => m.trim()).filter(Boolean),
    };
    try {
      if (game) await adminApi.updateGame(game.id, input);
      else await adminApi.createGame(input);
      invalidateGames();
      toast.success(game ? "Game updated" : "Game added", input.name);
      router.push("/admin/games");
    } catch (e) {
      toast.error("Couldn't save game", e instanceof Error ? e.message : undefined);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardBody className="space-y-6">
          <ImageField
            label="Game image"
            value={image}
            alt={name || "Game"}
            fallback={PLATFORM_IMAGE[platform]}
            fallbackNote={`No image set, so the default ${PLATFORM_LABEL[platform]} photo is shown`}
            error={errors.image?.message}
            onChange={(v) => setValue("image", v, { shouldDirty: true, shouldValidate: !!errors.image })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" required placeholder="e.g. Valorant" error={errors.name?.message} {...register("name")} />
            <Input label="Short name" required placeholder="Shown on badges" error={errors.shortName?.message} {...register("shortName")} />
            <Input label="Game ID" required disabled={!!game} placeholder="e.g. valorant" hint={game ? "Can't be changed after creation." : "Used in URLs and filters."} error={errors.id?.message} {...register("id")} />
            <Select label="Platform" required options={PLATFORMS.map((p) => ({ value: p, label: PLATFORM_LABEL[p] }))} error={errors.platform?.message} {...register("platform")} />
            <Select label="Badge colour" required options={TONES.map((t) => ({ value: t, label: t[0].toUpperCase() + t.slice(1) }))} error={errors.tone?.message} {...register("tone")} />
            <Input label="Player ID label" required placeholder="e.g. Riot ID, Player UID" error={errors.uidLabel?.message} {...register("uidLabel")} />
            <Input label="Player ID example" placeholder="e.g. Name#TAG" containerClassName="sm:col-span-2" error={errors.uidPlaceholder?.message} {...register("uidPlaceholder")} />
          </div>
          <fieldset aria-describedby="sizes-error">
            <legend className="mb-2 text-sm font-medium">
              Team sizes<span className="ml-0.5 text-danger" aria-hidden>*</span>
            </legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {SIZES.map((n) => (
                <Checkbox key={n} label={teamSizeLabel(n)} value={String(n)} {...register("teamSizes")} />
              ))}
            </div>
            {errors.teamSizes?.message && (
              <p id="sizes-error" role="alert" className="mt-1 text-xs text-danger">
                {errors.teamSizes.message}
              </p>
            )}
          </fieldset>
          <Textarea label="Maps / modes" required rows={3} hint="One per line (or comma-separated). Shown as suggestions when creating tournaments." error={errors.maps?.message} {...register("maps")} />
          <Checkbox label="Active (visible to players and available for new tournaments)" {...register("active")} />
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <RichTextEditor
                label="Description"
                hint="About the game, rules or anything players should know."
                placeholder="Write your game description..."
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.description?.message}
              />
            )}
          />
        </CardBody>
      </Card>
      <div className="mt-4">
        <SeoFields
          value={seo}
          onChange={(patch) => setValue("seo", { ...seo, ...patch }, { shouldDirty: true, shouldValidate: !!errors.seo })}
          errors={{ slug: errors.seo?.slug?.message, metaTitle: errors.seo?.metaTitle?.message, metaDescription: errors.seo?.metaDescription?.message, focusKeyword: errors.seo?.focusKeyword?.message }}
          basePath="/games/"
          name={name}
          savedSlug={game?.slug}
          fallbackDescription={defaultGameDescription({ name: name || "this game", platform, teamSizes: (teamSizes ?? []).map(Number) })}
          contentText={`${name} ${htmlToText(description)}`}
        />
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <LinkButton variant="ghost" href="/admin/games">
          Cancel
        </LinkButton>
        <Button type="submit" loading={isSubmitting}>
          {game ? "Save changes" : "Add game"}
        </Button>
      </div>
    </form>
  );
}

export function GameFormSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading game">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="aspect-5/2 w-full rounded-xl" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}
