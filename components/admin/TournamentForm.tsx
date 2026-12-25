"use client";

import { useRouter } from "next/navigation";
import { useFieldArray, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import { formatINR, fromISTInput, PLATFORM_LABEL, teamSizeLabel, toISTInput } from "@/lib/format";
import { useGames } from "@/hooks/useGames";
import type { Tournament, TournamentInput } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { gameImage } from "@/lib/images";
import { ImageField, IMAGE_VALUE_RE } from "./ImageField";
import { PublishSwitch } from "./AdminPosts";
import { EMPTY_SEO, SeoFields } from "./SeoFields";
import { seoFormSchema } from "@/lib/validation";
import { defaultTournamentDescription } from "@/lib/seoDefaults";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { useAdminChannel } from "./AdminChannel";

const num = (label: string, min = 0) =>
  z.number({ message: `${label} is required` }).refine((v) => Number.isFinite(v), `${label} is required`).refine((v) => v >= min, `${label} must be at least ${min}`);

const schema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters").max(60, "Title is too long"),
    game: z.string().min(1, "Choose a game"),
    teamSize: num("Team size", 1),
    map: z.string().trim().min(2, "Map / mode is required"),
    image: z
      .string()
      .trim()
      .refine((v) => !v || IMAGE_VALUE_RE.test(v), "Enter a full image URL starting with https://"),
    entryFee: num("Entry fee"),
    survivalBased: z.boolean(),
    killBased: z.boolean(),
    perKillPrize: num("Prize per kill", 1).refine((v) => Number.isInteger(v), "Whole rupees only"),
    prizePool: num("Prize pool"),
    slots: num("Slots", 2),
    startTime: z.string().min(1, "Start time is required"),
    rules: z.string().trim().min(10, "Add at least one rule"),
    prizeBreakup: z
      .array(z.object({ rank: z.string().trim().min(1, "Rank label required"), amount: num("Amount") }))
      .min(1, "Add at least one prize row"),
    seo: seoFormSchema,
  })
  .refine((v) => v.prizeBreakup.reduce((s, r) => s + (r.amount || 0), 0) <= v.prizePool, {
    path: ["prizeBreakup"],
    message: "Prize breakup total exceeds the prize pool",
  })
  .refine((v) => v.survivalBased || v.killBased, { path: ["survivalBased"], message: "Turn on at least one prize type" });

type Values = z.infer<typeof schema>;

/** Fields of a switched-off prize type are hidden, so they must not block saving: check valid stand-ins instead. */
const resolver: Resolver<Values> = (values, context, options) =>
  zodResolver(schema)(
    {
      ...values,
      ...(values.survivalBased ? {} : { prizePool: 0, prizeBreakup: [{ rank: "-", amount: 0 }] }),
      ...(values.killBased ? {} : { perKillPrize: 1 }),
    },
    context,
    options,
  );

const DEFAULT_BREAKUP = [
  { rank: "1st", amount: 1000 },
  { rank: "2nd", amount: 600 },
  { rank: "3rd", amount: 400 },
];
const DEFAULT_POOL = 2000;
const DEFAULT_PER_KILL = 10;

function toValues(t?: Tournament): Values {
  return t
    ? {
        title: t.title,
        game: t.game,
        teamSize: t.teamSize,
        map: t.map,
        image: t.image ?? "",
        entryFee: t.entryFee,
        survivalBased: t.survivalBased,
        killBased: t.killBased,
        perKillPrize: t.killBased ? t.perKillPrize : DEFAULT_PER_KILL,
        prizePool: t.survivalBased ? t.prizePool : DEFAULT_POOL,
        slots: t.slots,
        startTime: toISTInput(t.startTime),
        rules: t.rules.join("\n"),
        prizeBreakup: (t.survivalBased ? t.prizeBreakup : DEFAULT_BREAKUP).map((r) => ({ ...r })),
        seo: t.seo ? { ...EMPTY_SEO, ...t.seo, slug: t.slug ?? "" } : EMPTY_SEO,
      }
    : {
        title: "",
        game: "bgmi",
        teamSize: 4,
        map: "Erangel",
        image: "",
        entryFee: 50,
        survivalBased: true,
        killBased: false,
        perKillPrize: DEFAULT_PER_KILL,
        prizePool: DEFAULT_POOL,
        slots: 25,
        startTime: "",
        rules: "Mobile devices only. No emulators.\nJoin the room within 10 minutes of release.\nUse only registered IGN and UID.",
        prizeBreakup: DEFAULT_BREAKUP.map((r) => ({ ...r })),
        seo: EMPTY_SEO,
      };
}

function PrizeToggle({ title, description, checked, onChange }: { title: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${checked ? "border-success/40 bg-success/5" : "border-border"}`}>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted">{description}</p>
      </div>
      <PublishSwitch checked={checked} onChange={onChange} label={`${title} prizes`} />
    </div>
  );
}

export function TournamentForm({ tournament }: { tournament?: Tournament }) {
  const router = useRouter();
  const toast = useToast();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver, defaultValues: toValues(tournament), mode: "onTouched" });
  const { api, isApp, tournamentPath } = useAdminChannel();
  const { games, getGame } = useGames();
  const gameId = useWatch({ control, name: "game" });
  const selectedGame = getGame(gameId);
  const [image, title, seo, map, rules, startTime, entryFee, teamSize] = useWatch({ control, name: ["image", "title", "seo", "map", "rules", "startTime", "entryFee", "teamSize"] });
  const gameOptions = games.filter((g) => g.active || g.id === tournament?.game).map((g) => ({ value: g.id, label: `${g.name} (${PLATFORM_LABEL[g.platform]})` }));
  const sizeOptions = (selectedGame?.teamSizes ?? [1, 2, 4]).map((n) => ({ value: String(n), label: teamSizeLabel(n) }));
  const gameField = register("game", {
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
      const g = getGame(e.target.value);
      if (!g) return;
      if (!g.teamSizes.includes(getValues("teamSize"))) setValue("teamSize", g.teamSizes[0]);
      if (!g.maps.includes(getValues("map"))) setValue("map", g.maps[0] ?? "");
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "prizeBreakup" });

  const breakup = useWatch({ control, name: "prizeBreakup" });
  const pool = useWatch({ control, name: "prizePool" });
  const [survivalBased, killBased, perKillPrize] = useWatch({ control, name: ["survivalBased", "killBased", "perKillPrize"] });
  const total = (breakup ?? []).reduce((s: number, r: { amount: number }) => s + (Number(r.amount) || 0), 0);

  async function onSubmit(v: Values) {
    const input: TournamentInput = {
      title: v.title,
      game: v.game,
      teamSize: v.teamSize,
      map: v.map,
      image: v.image || undefined,
      entryFee: v.entryFee,
      survivalBased: v.survivalBased,
      killBased: v.killBased,
      perKillPrize: v.killBased ? v.perKillPrize : 0,
      prizePool: v.survivalBased ? v.prizePool : 0,
      slots: v.slots,
      startTime: fromISTInput(v.startTime),
      rules: v.rules.split("\n").map((r) => r.trim()).filter(Boolean),
      prizeBreakup: v.survivalBased ? v.prizeBreakup : [],
      seo: v.seo,
    };
    try {
      const saved = tournament ? await api.updateTournament(tournament.id, input) : await api.createTournament(input);
      toast.success(tournament ? "Tournament updated" : "Tournament created", saved.title);
      router.push(tournamentPath(saved));
    } catch (e) {
      toast.error("Couldn't save tournament", e instanceof Error ? e.message : undefined);
    }
  }

  const numOpts = { valueAsNumber: true } as const;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader title="Feature image" />
        <CardBody>
          <ImageField
            label="Tournament image"
            value={image}
            alt={title || "Tournament"}
            fallback={gameImage(selectedGame)}
            fallbackNote={selectedGame ? `No image set, so the ${selectedGame.shortName} image is shown` : "No image set, so the game's image is shown"}
            error={errors.image?.message}
            onChange={(v) => setValue("image", v, { shouldDirty: true, shouldValidate: !!errors.image })}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Basics" />
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Input label="Title" required containerClassName="sm:col-span-2" error={errors.title?.message} {...register("title")} />
          <Select label="Game" required placeholder={games.length ? "Select a game" : "Loading games…"} options={gameOptions} error={errors.game?.message} {...gameField} />
          <Select label="Team size" required options={sizeOptions} error={errors.teamSize?.message} {...register("teamSize", { valueAsNumber: true })} />
          <Input label="Map / mode" required suggestions={selectedGame?.maps} hint="Pick a suggestion or type your own." error={errors.map?.message} {...register("map")} />
          <Input label="Start time (IST)" type="datetime-local" required error={errors.startTime?.message} {...register("startTime")} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Entry & prizes" />
        <CardBody className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <PrizeToggle
              title="Survival based"
              description="Prizes by rank: 1st, 2nd, 3rd…"
              checked={survivalBased}
              onChange={(v) => setValue("survivalBased", v, { shouldDirty: true })}
            />
            <PrizeToggle
              title="Kill based"
              description={survivalBased ? "Money per kill for teams that don't win a rank prize." : "Money per kill for every team."}
              checked={killBased}
              onChange={(v) => setValue("killBased", v, { shouldDirty: true })}
            />
          </div>
          {!survivalBased && !killBased && (
            <p role="alert" className="text-xs text-danger">
              Turn on at least one prize type.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Entry fee (₹)" type="number" min={0} inputMode="numeric" required hint="0 = free" error={errors.entryFee?.message} {...register("entryFee", numOpts)} />
            <Input label="Slots (teams)" type="number" min={2} inputMode="numeric" required error={errors.slots?.message} {...register("slots", numOpts)} />
            {survivalBased && (
              <Input label="Prize pool (₹)" type="number" min={0} inputMode="numeric" required hint="For survival prizes" error={errors.prizePool?.message} {...register("prizePool", numOpts)} />
            )}
            {killBased && (
              <Input label="Prize per kill (₹)" type="number" min={1} inputMode="numeric" required hint={survivalBased ? "Paid on top of the prize pool" : undefined} error={errors.perKillPrize?.message} {...register("perKillPrize", numOpts)} />
            )}
          </div>
        </CardBody>
      </Card>

      {survivalBased && (
        <Card>
          <CardHeader
            title="Survival prize breakup"
            action={
              <Button size="sm" variant="outline" icon={<Plus className="size-4" />} onClick={() => append({ rank: `${fields.length + 1}th`, amount: 0 })}>
                Add row
              </Button>
            }
          />
          <CardBody className="space-y-3">
            {fields.map((f: { id: string }, i: number) => (
              <div key={f.id} className="grid grid-cols-[1fr_1fr_auto] items-start gap-2">
                <Input label="Rank" aria-label={`Rank label for row ${i + 1}`} error={errors.prizeBreakup?.[i]?.rank?.message} {...register(`prizeBreakup.${i}.rank` as const)} />
                <Input label="Amount (₹)" type="number" min={0} inputMode="numeric" error={errors.prizeBreakup?.[i]?.amount?.message} {...register(`prizeBreakup.${i}.amount` as const, numOpts)} />
                <Button variant="ghost" className="mt-6" aria-label={`Remove prize row ${i + 1}`} disabled={fields.length === 1} onClick={() => remove(i)}>
                  <Trash2 className="size-4 text-danger" aria-hidden />
                </Button>
              </div>
            ))}
            <p className={`text-sm ${total > (pool || 0) ? "text-danger" : "text-muted"}`}>
              Total: {formatINR(total)} of {formatINR(pool || 0)} prize pool
            </p>
            {(errors.prizeBreakup?.root?.message || errors.prizeBreakup?.message) && (
              <p role="alert" className="text-xs text-danger">
                {errors.prizeBreakup?.root?.message ?? errors.prizeBreakup?.message}
              </p>
            )}
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title="Rules" />
        <CardBody>
          <Textarea label="Rules (one per line)" rows={6} required error={errors.rules?.message} {...register("rules")} />
        </CardBody>
      </Card>

      {/* App tournaments have no public web page, so there is nothing for search engines. */}
      {!isApp && (
        <SeoFields
          value={seo}
          onChange={(patch) => setValue("seo", { ...seo, ...patch }, { shouldDirty: true, shouldValidate: !!errors.seo })}
          errors={{ slug: errors.seo?.slug?.message, metaTitle: errors.seo?.metaTitle?.message, metaDescription: errors.seo?.metaDescription?.message, focusKeyword: errors.seo?.focusKeyword?.message }}
          basePath="/tournaments/"
          name={title}
          savedSlug={tournament?.slug}
          fallbackDescription={defaultTournamentDescription(
            { title: title || "This tournament", startTime: startTime && !Number.isNaN(Date.parse(`${startTime}:00+05:30`)) ? fromISTInput(startTime) : undefined, entryFee: Number(entryFee) || 0, prizePool: Number(pool) || 0, survivalBased, killBased, perKillPrize: Number(perKillPrize) || 0, teamSize: Number(teamSize) || 1, map: map || "-" },
            selectedGame?.name,
          )}
          contentText={`${title} ${map} ${rules} ${selectedGame?.name ?? ""}`}
        />
      )}

      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {tournament ? "Save changes" : "Create tournament"}
        </Button>
      </div>
    </form>
  );
}
