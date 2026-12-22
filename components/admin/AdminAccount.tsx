"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound } from "lucide-react";
import { adminAuthApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { passwordSchema } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { AdminPageHeader } from "./AdminShell";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords don't match" })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: "Use a different password from the current one" });
type Values = z.infer<typeof schema>;

export function AdminAccount() {
  const { user, isSuperAdmin } = useAuth();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { currentPassword: "", newPassword: "", confirm: "" } });

  async function onSubmit(v: Values) {
    try {
      await adminAuthApi.changePassword(v.currentPassword, v.newPassword);
      toast.success("Password changed", "You've been logged out on your other devices.");
      reset();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Couldn't change password";
      setError(/current/i.test(msg) ? "currentPassword" : "newPassword", { message: msg });
    }
  }

  return (
    <>
      <AdminPageHeader title="My account" description={user ? `${user.name} · ${user.email}${isSuperAdmin ? " · Super admin" : ""}` : undefined} />
      <Card className="max-w-xl">
        <CardHeader title="Change password" />
        <CardBody>
          <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Current password" type="password" autoComplete="current-password" required error={errors.currentPassword?.message} {...register("currentPassword")} />
            <Input label="New password" type="password" autoComplete="new-password" required hint="At least 8 characters, with a letter and a number." error={errors.newPassword?.message} {...register("newPassword")} />
            <Input label="Confirm new password" type="password" autoComplete="new-password" required error={errors.confirm?.message} {...register("confirm")} />
            <p className="text-xs text-muted">You stay logged in here; every other device is logged out.</p>
            <div className="flex justify-end">
              <Button type="submit" loading={isSubmitting} icon={<KeyRound className="size-4" />}>
                Change password
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  );
}
