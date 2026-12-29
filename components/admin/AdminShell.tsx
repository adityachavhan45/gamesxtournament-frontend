"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { ArrowLeft, Banknote, BookOpen, CreditCard, Download, ExternalLink, KeyRound, LogOut, Gamepad2, LayoutDashboard, Menu, Newspaper, ShieldCheck, Smartphone, Swords, Users, X, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/format";
import { ADMIN_APP_PATH } from "@/lib/paths";
import { Logo } from "@/components/layout/Logo";
import { Badge } from "@/components/ui/Badge";
import { SkeletonList } from "@/components/ui/Skeleton";
import { useAdminChannel } from "./AdminChannel";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  superOnly?: boolean;
}

/** The website's admin. */
const WEBSITE_ITEMS: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: ADMIN_APP_PATH, label: "Mobile app", icon: Smartphone },
  { href: "/admin/tournaments", label: "Tournaments", icon: Swords },
  { href: "/admin/games", label: "Games", icon: Gamepad2 },
  { href: "/admin/blog", label: "Blog", icon: BookOpen },
  { href: "/admin/news", label: "News", icon: Newspaper },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: Banknote },
  { href: "/admin/admins", label: "Admins", icon: ShieldCheck, superOnly: true },
  { href: "/admin/account", label: "My account", icon: KeyRound },
];

/** The mobile app's own admin: shown instead of the website's links under /admin/dashboard/mobile-app. */
const APP_ITEMS: NavItem[] = [
  { href: ADMIN_APP_PATH, label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: `${ADMIN_APP_PATH}/tournaments`, label: "Tournaments", icon: Swords },
  { href: `${ADMIN_APP_PATH}/players`, label: "Players & funds", icon: Users },
  { href: `${ADMIN_APP_PATH}/payments`, label: "Payments", icon: CreditCard },
  { href: `${ADMIN_APP_PATH}/withdrawals`, label: "Withdrawals", icon: Banknote },
  { href: `${ADMIN_APP_PATH}/download`, label: "App download", icon: Download },
];

const isAppPath = (pathname: string) => pathname === ADMIN_APP_PATH || pathname.startsWith(`${ADMIN_APP_PATH}/`);

function useInApp() {
  return isAppPath(usePathname());
}

function SidebarLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { isSuperAdmin } = useAuth();
  const inApp = isAppPath(pathname);
  const items = inApp ? APP_ITEMS : WEBSITE_ITEMS;
  const list = (
    <ul className="space-y-1">
      {items.filter((i) => !i.superOnly || isSuperAdmin).map(({ href, label, icon: Icon, exact }) => {
        const active = pathname === href || (!exact && pathname.startsWith(`${href}/`));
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
  if (!inApp) return list;
  return (
    <>
      <p className="mb-3 flex items-center gap-2 px-3 text-sm font-semibold">
        <Smartphone className="size-4 text-accent" aria-hidden /> Mobile app
      </p>
      {list}
      <Link href="/admin/dashboard" onClick={onNavigate} className="mt-4 flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> Website admin
      </Link>
    </>
  );
}

function ViewSiteLink() {
  if (useInApp()) return null;
  return (
    <Link href="/" className="flex items-center gap-1.5 text-muted hover:text-fg">
      <ExternalLink className="size-4" aria-hidden /> View site
    </Link>
  );
}

function AreaTitle() {
  return useInApp() ? "Mobile app admin" : "Admin";
}

function Links(props: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<SkeletonList count={6} className="space-y-1" itemClassName="h-10" />}>
      <SidebarLinks {...props} />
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
      <Suspense fallback={null}>
        <ViewSiteLink />
      </Suspense>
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
        <nav aria-label="Admin" className="scrollbar-none min-h-0 flex-1 overflow-y-auto">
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
          <span className="font-display text-lg font-semibold tracking-tight">
            <Suspense fallback="Admin">
              <AreaTitle />
            </Suspense>
          </span>
        </header>
        <main id="main" className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 lg:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminPageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  const { isApp } = useAdminChannel();
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {isApp && (
          <Badge tone="accent" className="mb-2">
            Mobile app only
          </Badge>
        )}
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
