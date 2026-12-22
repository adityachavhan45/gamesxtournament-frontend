"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Banknote, BookOpen, ExternalLink, KeyRound, LogOut, Gamepad2, LayoutDashboard, Menu, Newspaper, ShieldCheck, Swords, Users, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/format";
import { Logo } from "@/components/layout/Logo";

const ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/tournaments", label: "Tournaments", icon: Swords },
  { href: "/admin/games", label: "Games", icon: Gamepad2 },
  { href: "/admin/blog", label: "Blog", icon: BookOpen },
  { href: "/admin/news", label: "News", icon: Newspaper },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: Banknote },
  { href: "/admin/admins", label: "Admins", icon: ShieldCheck, superOnly: true },
  { href: "/admin/account", label: "My account", icon: KeyRound },
];

function SidebarLinks({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  const { isSuperAdmin } = useAuth();
  return (
    <ul className="space-y-1">
      {ITEMS.filter((i) => !i.superOnly || isSuperAdmin).map(({ href, label, icon: Icon, exact }) => {
        const active = !!pathname && (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-primary/15 text-primary" : "text-muted hover:bg-surface-2 hover:text-fg",
              )}
            >
              <Icon className="size-4" aria-hidden /> {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveSidebarLinks(props: { onNavigate?: () => void }) {
  return <SidebarLinks pathname={usePathname()} {...props} />;
}

function Links(props: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<SidebarLinks pathname={null} {...props} />}>
      <ActiveSidebarLinks {...props} />
    </Suspense>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, isSuperAdmin, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const footer = (
    <div className="space-y-2 border-t border-border pt-4 text-sm">
      <p className="truncate text-muted">
        {user?.name}
        {isSuperAdmin && <span> · Super admin</span>}
      </p>
      <Link href="/" className="flex items-center gap-1.5 text-muted hover:text-fg">
        <ExternalLink className="size-4" aria-hidden /> View site
      </Link>
      <button
        type="button"
        onClick={async () => {
          await logout();
          router.replace("/admin/login");
        }}
        className="flex items-center gap-1.5 text-danger hover:underline"
      >
        <LogOut className="size-4" aria-hidden /> Logout
      </button>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="hidden w-60 shrink-0 flex-col gap-6 border-r border-border bg-surface p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh" aria-label="Admin navigation">
        <Logo />
        <nav aria-label="Admin" className="flex-1">
          <Links />
        </nav>
        {footer}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto bg-surface p-4">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="text-muted hover:text-fg">
                <X className="size-5" />
              </button>
            </div>
            <nav aria-label="Admin" className="flex-1">
              <Links onNavigate={() => setOpen(false)} />
            </nav>
            {footer}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-bg/90 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" aria-expanded={open} className="rounded-md p-1 text-muted hover:text-fg">
            <Menu className="size-6" />
          </button>
          <span className="font-display text-lg font-semibold tracking-tight">Admin</span>
        </header>
        <main id="main" className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 lg:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminPageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
