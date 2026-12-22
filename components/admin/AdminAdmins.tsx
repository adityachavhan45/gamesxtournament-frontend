"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, ShieldCheck, UserMinus, UserPlus } from "lucide-react";
import { adminApi, type AdminAccount } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useResetOnHide } from "@/hooks/useResetOnHide";
import { useAuth } from "@/lib/auth";
import { emailSchema, nameSchema, passwordSchema, phoneSchema } from "@/lib/validation";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { RequireAuth } from "@/components/layout/RequireAuth";
import { AdminPageHeader } from "./AdminShell";
import { ConfirmDialog } from "./ConfirmDialog";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "super_admin", label: "Super admin" },
];

const addSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema.or(z.literal("")),
  password: passwordSchema,
  role: z.enum(["admin", "super_admin"], { message: "Choose a role" }),
});
type AddValues = z.infer<typeof addSchema>;

function AddAdminForm({ onAdded }: { onAdded: () => void }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddValues>({ resolver: zodResolver(addSchema), defaultValues: { name: "", email: "", phone: "", password: "", role: "admin" } });

  async function onSubmit(v: AddValues) {
    try {
      const u = await adminApi.addAdmin(v);
      toast.success("Admin account created", `${u.name} can now log in at /admin/login as ${v.role === "super_admin" ? "a super admin" : "an admin"}.`);
      reset();
      onAdded();
    } catch (e) {
      setError("email", { message: e instanceof Error ? e.message : "Couldn't add admin" });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid items-start gap-3 sm:grid-cols-2">
      <Input label="Name" autoComplete="off" required error={errors.name?.message} {...register("name")} />
      <Input label="Email" type="email" autoComplete="off" required hint="Separate from any player account." error={errors.email?.message} {...register("email")} />
      <Input label="Phone" type="tel" inputMode="numeric" autoComplete="off" hint="Optional" error={errors.phone?.message} {...register("phone")} />
      <Input label="Password" type="password" autoComplete="new-password" required error={errors.password?.message} {...register("password")} />
      <Select label="Role" required options={ROLE_OPTIONS} error={errors.role?.message} {...register("role")} />
      <Button type="submit" className="sm:mt-6" loading={isSubmitting} icon={<UserPlus className="size-4" />}>
        Create admin
      </Button>
    </form>
  );
}

const passwordFormSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords don't match" });
type PasswordValues = z.infer<typeof passwordFormSchema>;

/** Super admin sets a new password for a normal admin. */
function SetPasswordDialog({ admin, onClose }: { admin: AdminAccount | null; onClose: () => void }) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordFormSchema), defaultValues: { password: "", confirm: "" } });

  function close() {
    reset();
    onClose();
  }

  async function onSubmit(v: PasswordValues) {
    if (!admin) return;
    try {
      await adminApi.setAdminPassword(admin.id, v.password);
      toast.success("Password changed", `${admin.name} has been logged out everywhere and must use the new password.`);
      close();
    } catch (e) {
      setError("password", { message: e instanceof Error ? e.message : "Couldn't change password" });
    }
  }

  return (
    <Modal open={!!admin} onClose={() => !isSubmitting && close()} title={`Set password for ${admin?.name ?? ""}`} size="sm">
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <p className="text-sm text-muted">
          They&apos;ll be logged out on every device. Share the new password with <span className="text-fg">{admin?.email}</span> privately.
        </p>
        <Input label="New password" type="password" autoComplete="new-password" required hint="At least 8 characters, with a letter and a number." error={errors.password?.message} {...register("password")} />
        <Input label="Confirm new password" type="password" autoComplete="new-password" required error={errors.confirm?.message} {...register("confirm")} />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} icon={<KeyRound className="size-4" />}>
            Set password
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function AdminsManager() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [removing, setRemoving] = useState<AdminAccount | null>(null);
  const [passwordFor, setPasswordFor] = useState<AdminAccount | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  useResetOnHide(() => {
    setRemoving(null);
    setPasswordFor(null);
  });
  const { data, initialLoading, refetch, setData } = useApi(() => adminApi.listAdmins(), "admins");

  async function changeRole(u: AdminAccount, role: "admin" | "super_admin") {
    setBusyId(u.id);
    try {
      const updated = await adminApi.changeRole(u.id, role);
      setData((list) => (list ?? []).map((x) => (x.id === updated.id ? updated : x)));
      toast.success("Role updated", `${updated.name} is now ${role.replace("_", " ")} and will need to log in again.`);
    } catch (e) {
      toast.error("Couldn't change role", e instanceof Error ? e.message : undefined);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <AdminPageHeader title="Admins" description="Super admin only: manage who can access the admin panel. Change your own password in My account." />
      <Card className="mb-6">
        <CardHeader title="Create admin account" />
        <CardBody>
          <AddAdminForm onAdded={refetch} />
        </CardBody>
      </Card>
      {initialLoading ? (
        <SkeletonList count={3} className="space-y-2" itemClassName="h-12" />
      ) : !data?.length ? (
        <EmptyState icon={<ShieldCheck className="size-6" />} title="No admins" />
      ) : (
        <Table caption="Admins" labels={["Name", "Email", "Role", "Action"]}>
          <THead>
            <tr>
              <TH>Name</TH>
              <TH>Email</TH>
              <TH>Role</TH>
              <TH className="text-right">Action</TH>
            </tr>
          </THead>
          <TBody>
            {data.map((u) => {
              const self = u.id === me?.id;
              return (
                <TR key={u.id}>
                  <TD className="font-medium">
                    {u.name} {self && <span className="text-xs text-muted">(you)</span>}
                  </TD>
                  <TD className="text-muted">{u.email}</TD>
                  <TD className="w-48">
                    <Select
                      aria-label={`Role for ${u.name}`}
                      options={ROLE_OPTIONS}
                      value={u.role}
                      disabled={self || busyId === u.id}
                      onChange={(e) => changeRole(u, e.target.value as "admin" | "super_admin")}
                      className="h-9"
                      containerClassName="w-40 md:w-auto"
                    />
                  </TD>
                  <TD className="text-right">
                    <div className="flex flex-wrap justify-end gap-1">
                      {self ? (
                        <LinkButton size="sm" variant="ghost" href="/admin/account">
                          <KeyRound className="size-4" aria-hidden /> My password
                        </LinkButton>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={u.role === "super_admin"}
                          title={u.role === "super_admin" ? "Super admins change their own password" : undefined}
                          icon={<KeyRound className="size-4" />}
                          onClick={() => setPasswordFor(u)}
                        >
                          Set password
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" disabled={self} icon={<UserMinus className="size-4 text-danger" />} onClick={() => setRemoving(u)}>
                        Remove
                      </Button>
                    </div>
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      )}
      <SetPasswordDialog admin={passwordFor} onClose={() => setPasswordFor(null)} />
      <ConfirmDialog
        open={!!removing}
        title="Remove admin?"
        description={
          <>
            <strong className="text-fg">{removing?.name}</strong>&rsquo;s admin account will be deleted and they will no longer be able to log in.
          </>
        }
        confirmLabel="Remove admin"
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          if (!removing) return;
          try {
            await adminApi.removeAdmin(removing.id);
            toast.success("Admin removed", removing.name);
            refetch();
          } catch (e) {
            toast.error("Couldn't remove admin", e instanceof Error ? e.message : undefined);
          }
        }}
      />
    </>
  );
}

/** Super-admin only; regular admins are redirected to login. */
export function AdminAdmins() {
  return (
    <RequireAuth roles={["super_admin"]}>
      <AdminsManager />
    </RequireAuth>
  );
}
