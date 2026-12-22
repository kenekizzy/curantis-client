"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  FileWarning,
  Home,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { NotificationBell } from "@/components/layout/notification-bell";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Overview", icon: Home },
  { href: "/search", label: "Find Caregivers", icon: Search },
  { href: "/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/chat", label: "Messages", icon: MessageSquare },
  { href: "/reports", label: "Reports", icon: FileWarning },
];

const ACCOUNT_NAV = [
  { href: "/profile", label: "Care Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE_NAV = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/profile", label: "Profile", icon: User },
];

function isRouteActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href === "/search") {
    return pathname.startsWith("/search") || pathname.startsWith("/caregivers");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getPageTitle(pathname: string | null) {
  if (!pathname || pathname === "/dashboard") return "Overview";
  if (pathname.startsWith("/search")) return "Find Caregivers";
  if (pathname.startsWith("/caregivers")) return "Caregiver Profile";
  if (pathname.startsWith("/bookings")) return "Bookings";
  if (pathname.startsWith("/chat")) return "Messages";
  if (pathname.startsWith("/reports")) return "Incident Reports";
  if (pathname.startsWith("/profile")) return "Care Profile";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Dashboard";
}

export function DashboardNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return (
    <div className="flex min-h-screen bg-muted/35 dark:bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <BrandLogo href="/dashboard" size="sm" />
        </div>

        <nav className="flex flex-1 flex-col justify-between p-3.5">
          <div className="space-y-6">
            <div>
              <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Care
              </p>
              <ul className="space-y-1">
                {PRIMARY_NAV.map(({ href, label, icon: Icon }) => {
                  const active = isRouteActive(pathname, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-brand-100 text-brand-900 dark:bg-brand-500/15 dark:text-brand-200"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            active
                              ? "text-brand-600 dark:text-brand-500"
                              : "text-muted-foreground",
                          )}
                        />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Account
              </p>
              <ul className="space-y-1">
                {ACCOUNT_NAV.map(({ href, label, icon: Icon }) => {
                  const active = isRouteActive(pathname, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-brand-100 text-brand-900 dark:bg-brand-500/15 dark:text-brand-200"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            active
                              ? "text-brand-600 dark:text-brand-500"
                              : "text-muted-foreground",
                          )}
                        />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-200/70 bg-brand-50 p-4 dark:border-brand-500/20 dark:bg-brand-500/10">
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-900 dark:text-brand-200">
              <ShieldCheck className="size-4 text-brand-600 dark:text-brand-500" />
              Escrow Protected
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Every caregiver booking is verified and held safely until care is
              confirmed.
            </p>
          </div>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <BrandLogo href="/dashboard" size="sm" />
            </div>
            <h2 className="hidden text-base font-semibold tracking-tight text-foreground md:block">
              {pageTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/search"
              className="hidden items-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-brand-700 sm:inline-flex"
            >
              <Search className="size-3.5" />
              Find caregiver
            </Link>
            <ThemeToggle />
            <Link
              href="/settings"
              className="flex size-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
              aria-label="Settings"
            >
              <Settings className="size-4" />
            </Link>
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-20 md:pb-8">{children}</main>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-5">
          {MOBILE_NAV.map(({ href, label, icon: Icon }) => {
            const active = isRouteActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                    active
                      ? "text-brand-600 dark:text-brand-500"
                      : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
