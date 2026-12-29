import { Gamepad2, Home, Swords, User, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
}

export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/tournaments", label: "Tournaments" },
  { href: "/games", label: "Games" },
  { href: "/news", label: "News" },
  { href: "/blog", label: "Blog" },
  { href: "/dashboard", label: "My Matches" },
];

export const MORE_NAV: NavItem[] = [
  { href: "/profile", label: "Profile" },
  { href: "/download", label: "Download App" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/fair-play", label: "Fair Play" },
];

export const BOTTOM_NAV: (NavItem & { icon: LucideIcon })[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/tournaments", label: "Tournaments", icon: Swords },
  { href: "/dashboard", label: "My Matches", icon: Gamepad2 },
  { href: "/profile", label: "Profile", icon: User },
];

export function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
