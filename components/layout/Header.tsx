"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Download, LayoutDashboard, LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/format";
import { LinkButton } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Logo } from "./Logo";
import { MAIN_NAV, MORE_NAV, isActive } from "./nav";

function DesktopNav({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {MAIN_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ActiveDesktopNav() {
  return <DesktopNav pathname={usePathname()} />;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function AccountArea({ pathname }: { pathname: string | null }) {
  const { ready, user, logout } = useAuth();
  const router = useRouter();
  const menuId = useId();
  // Menu is tied to the path it was opened on, so it closes on navigation.
  const [openOn, setOpenOn] = useState<string | null | false>(false);
  const open = openOn !== false && openOn === pathname;

  if (!ready) return <Skeleton className="h-9 w-24" />;

  if (!user) {
    const next = pathname && pathname !== "/login" ? `?next=${encodeURIComponent(pathname)}` : "";
    return (
      <LinkButton href={`/login${next}`} size="sm">
        Login
      </LinkButton>
    );
  }

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenOn(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpenOn(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpenOn(open ? false : pathname)}
        className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-2 transition-colors hover:border-muted/50"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-surface-2 text-xs font-medium text-fg ring-1 ring-border" aria-hidden>
          {initials(user.name)}
        </span>
        <span className="hidden max-w-28 truncate text-sm sm:inline">{user.name.split(" ")[0]}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden />
        <span className="sr-only">Account menu</span>
      </button>
      {open && (
        <div id={menuId} role="menu" className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-2xl shadow-black/60">
          <p className="truncate border-b border-border px-3 py-2 text-xs text-muted">{user.email}</p>
          <MenuLink href="/dashboard" icon={<LayoutDashboard className="size-4" />}>Dashboard</MenuLink>
          <MenuLink href="/profile" icon={<UserIcon className="size-4" />}>Profile</MenuLink>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpenOn(false);
              void logout();
              router.push("/");
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-danger hover:bg-surface-2"
          >
            <LogOut className="size-4" aria-hidden /> Logout
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} role="menuitem" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-surface-2">
      <span className="text-muted" aria-hidden>
        {icon}
      </span>
      {children}
    </Link>
  );
}

function ActiveAccountArea() {
  return <AccountArea pathname={usePathname()} />;
}

/**
 * Hamburger menu for phones & tablets (< lg), on the right of the header. Opens a drawer that slides in from the
 * right edge and slides back out to the right when closed. Rendered in <body> (the header's backdrop blur would
 * otherwise clip a fixed, full-height panel).
 */
function MobileMenu({ pathname }: { pathname: string | null }) {
  const panelId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Navigating away (link, back button) slides the drawer out.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open && !closing) setClosing(true);
  }

  const close = useCallback(() => setClosing(true), []);
  const finish = () => {
    setOpen(false);
    setClosing(false);
  };

  // Pages stay mounted (Activity): drop the drawer when this header is hidden or unmounted.
  useLayoutEffect(() => () => setOpen(false), []);

  // Backup for the slide-out: unmount even if animationend never arrives (background tab, reduced motion quirks).
  useEffect(() => {
    if (!closing) return;
    const t = window.setTimeout(finish, 350);
    return () => window.clearTimeout(t);
  }, [closing]);

  // Screen grows to desktop size (rotate / resize) while open: the drawer is hidden there, so drop it at once.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 64rem)");
    const onChange = () => mq.matches && finish();
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open]);

  // While open: lock page scroll, focus the close button, close on Escape; give focus back to the hamburger after.
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      trigger?.focus({ preventScroll: true });
    };
  }, [open, close]);

  const expanded = open && !closing;

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        aria-label={expanded ? "Close menu" : "Open menu"}
        onClick={() => (expanded ? close() : (setClosing(false), setOpen(true)))}
        className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
      >
        <Menu className="size-5" />
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={close}
              className={cn("absolute inset-0 bg-black/60 backdrop-blur-[2px] motion-reduce:[animation-duration:1ms]", closing ? "animate-fade-out" : "animate-fade-in")}
            />
            <div
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              onAnimationEnd={(e) => {
                if (closing && e.target === e.currentTarget) finish();
              }}
              className={cn(
                "absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col border-l border-border bg-surface shadow-2xl shadow-black/60 motion-reduce:[animation-duration:1ms]",
                "pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]",
                closing ? "animate-drawer-out" : "animate-drawer-in",
              )}
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
                <h2 id={titleId} className="font-display text-base font-semibold tracking-tight">
                  Menu
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label="Close menu"
                  className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
                >
                  <X className="size-5" />
                </button>
              </div>
              <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain px-3 py-3">
                <ul className="grid gap-1">
                  {[...MAIN_NAV, ...MORE_NAV].map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={close}
                          className={cn(
                            "block rounded-lg px-3 py-3 text-base font-medium transition-colors",
                            active ? "bg-surface-2 text-primary" : "text-muted hover:bg-surface-2 hover:text-fg",
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function ActiveMobileMenu() {
  return <MobileMenu pathname={usePathname()} />;
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-4">
        <Logo markOnly />
        <Suspense fallback={<DesktopNav pathname={null} />}>
          <ActiveDesktopNav />
        </Suspense>
        <div className="flex items-center gap-1 sm:gap-2">
          <LinkButton href="/download" variant="outline" size="sm" aria-label="Download the Android app" className="gap-1.5 px-2.5 sm:px-3">
            <Download className="size-4" aria-hidden />
            <span className="hidden sm:inline">Get App</span>
          </LinkButton>
          <Suspense fallback={<Skeleton className="h-9 w-24" />}>
            <ActiveAccountArea />
          </Suspense>
          <Suspense fallback={<MobileMenu pathname={null} />}>
            <ActiveMobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
