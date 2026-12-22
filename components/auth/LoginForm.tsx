"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/lib/auth";
import { emailSchema } from "@/lib/validation";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z.object({
  email: emailSchema,
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type Values = z.infer<typeof schema>;

/** Admin panel login (email + password, `admin_users` table). Players log in with Google only (GoogleAuth). */
export function LoginForm() {
  const params = useSearchParams();
  const rawNext = params.get("next");
  const next = rawNext?.startsWith("/admin") && !rawNext.startsWith("/admin/login") ? rawNext : "/admin/dashboard";
  const router = useRouter();
  const { login } = useAuth();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      const user = await login(values.email, values.password);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      router.replace(next);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Login failed");
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {serverError}
        </p>
      )}
      <Input label="Email" type="email" autoComplete="email" required error={errors.email?.message} {...register("email")} />
      <Input label="Password" type="password" autoComplete="current-password" required error={errors.password?.message} {...register("password")} />
      <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
        Login
      </Button>
    </form>
  );
}
