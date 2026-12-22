"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera } from "lucide-react";
import { userApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ignSchema, nameSchema, phoneSchema, uidSchema } from "@/lib/validation";
import { useGames } from "@/hooks/useGames";
import { PLATFORM_LABEL } from "@/lib/format";
import { Skeleton } from "@/components/ui/Skeleton";
import type { User } from "@/lib/types";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { WalletCard } from "@/components/wallet/WalletCard";

const optionalUid = z
  .string()
  .trim()
  .refine((v) => v === "" || uidSchema.safeParse(v).success, "Enter a valid game ID (3–40 characters)");

const profileSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  ign: ignSchema,
  gameIds: z.record(z.string(), optionalUid),
});
type ProfileValues = z.infer<typeof profileSchema>;

function ProfileForm({ user }: { user: User }) {
  const { refresh } = useAuth();
  const { activeGames, loading: gamesLoading } = useGames();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone, ign: user.ign ?? "", gameIds: { ...user.gameIds } },
  });

  async function onSubmit(v: ProfileValues) {
    try {
      const updated = await userApi.updateProfile({
        name: v.name,
        phone: v.phone,
        ign: v.ign,
        gameIds: Object.fromEntries(Object.entries(v.gameIds).filter(([, id]) => id.trim() !== "")),
      });
      refresh(updated);
      reset(v);
      toast.success("Profile updated");
    } catch (e) {
      toast.error("Couldn't update profile", e instanceof Error ? e.message : undefined);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative flex size-20 items-center justify-center rounded-full bg-primary/20 font-display text-3xl font-semibold tracking-tight text-primary" role="img" aria-label={`Avatar for ${user.name}`}>
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <Button variant="outline" size="sm" icon={<Camera className="size-4" />} onClick={() => toast.info("Photo upload coming soon")}>
            Change photo
          </Button>
          <p className="mt-1 text-xs text-muted">JPG or PNG, max 2 MB.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" autoComplete="name" required error={errors.name?.message} {...register("name")} />
        <Input label="Email" value={user.email} readOnly disabled hint="Contact support to change your email." />
        <Input label="Mobile number" type="tel" inputMode="numeric" leading="+91" maxLength={10} required error={errors.phone?.message} {...register("phone")} />
        <Input label="In-game name" autoComplete="off" required hint="Auto-filled when you join a tournament." error={errors.ign?.message} {...register("ign")} />
      </div>
      <fieldset className="space-y-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-semibold">Saved game IDs</legend>
        <p className="text-xs text-muted">Saved IDs are auto-filled when you join a tournament for that game. Leave blank for games you don&apos;t play.</p>
        {gamesLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {activeGames.map((g) => (
              <Input
                key={g.id}
                label={`${g.name} ${g.uidLabel}`}
                placeholder={g.uidPlaceholder}
                autoComplete="off"
                hint={PLATFORM_LABEL[g.platform]}
                error={errors.gameIds?.[g.id]?.message}
                {...register(`gameIds.${g.id}` as const)}
              />
            ))}
          </div>
        )}
      </fieldset>
      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

export function Profile() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Profile</h1>
      <WalletCard />
      <Card>
        <CardHeader title="Account details" />
        <CardBody>
          <ProfileForm key={user.id} user={user} />
        </CardBody>
      </Card>
    </div>
  );
}
