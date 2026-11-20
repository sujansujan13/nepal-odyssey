"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { usePermission } from "@/hooks/use-permission";
import { useAuth } from "@/hooks/use-auth";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { PERMISSIONS } from "@starter/types";
import {
  LayoutDashboard,
  Compass,
  CalendarCheck2,
  MailQuestion,
  BookOpenText,
  MapPin,
  ArrowLeft,
  Mountain,
  LogOut,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Executive Overview", icon: LayoutDashboard },
  { href: "/admin/tours", label: "Expeditions & Tours", icon: Compass },
  { href: "/admin/bookings", label: "Reservations", icon: CalendarCheck2 },
  { href: "/admin/inquiries", label: "Inquiry Pipeline", icon: MailQuestion },
  { href: "/admin/blogs", label: "Himalayan Journal", icon: BookOpenText },
  { href: "/admin/destinations", label: "Destinations", icon: MapPin },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, can, isActive, isLoading } = usePermission();
  const { logout } = useAuth();

  // Auth and RBAC guard
  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/login");
      } else if (!isActive) {
        router.replace("/login");
      }
    }
  }, [isLoading, user, isActive, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-white font-mono text-sm">
        <div className="flex items-center gap-3">
          <Mountain className="h-6 w-6 text-amber-500 animate-pulse" />
          <span>Authenticating Expedition Ops Console...</span>
        </div>
      </div>
    );
  }

  // Permission check: Operator must be admin, superadmin, or possess travel/booking permissions
  const isAuthorized =
    user?.role === "admin" ||
    user?.role === "superadmin" ||
    can(PERMISSIONS.TRAVEL_CONTENT_MANAGE) ||
    can(PERMISSIONS.BOOKINGS_READ_ANY);

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-6 text-center">
        <div className="max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl">
          <Shield className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h1 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">
            Access Restricted
          </h1>
          <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
            Your account ({user?.email}) does not hold administrative clearance for the Nepal Odyssey
            Expedition CMS. Contact operations leadership for authorization.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold text-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Public Site</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md flex flex-col justify-between shrink-0 h-screen select-none z-30">
        <div>
          {/* Brand Mark */}
          <div className="h-20 px-6 border-b border-zinc-200/80 dark:border-zinc-800/80 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-bold">
              <Mountain className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif font-bold text-sm text-zinc-900 dark:text-white leading-tight">
                Nepal Odyssey
              </div>
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                Expedition Operations
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="px-3 py-6 space-y-1">
            <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-zinc-400 font-bold">
              CMS Console
            </div>
            {ADMIN_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all group",
                    isActive
                      ? "bg-amber-500 text-zinc-950 font-bold shadow-sm shadow-amber-500/20"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform group-hover:scale-105",
                      isActive ? "text-zinc-950" : "text-amber-500",
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer info & Return to site */}
        <div className="p-4 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-mono text-zinc-500 hover:text-amber-500 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Public Website</span>
          </Link>

          <div className="flex items-center justify-between px-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
            <span className="text-[10px] font-mono text-zinc-400 capitalize">
              Role: {user?.role}
            </span>
            <button
              type="button"
              onClick={() => logout()}
              title="Logout"
              className="text-zinc-400 hover:text-rose-500 transition-colors p-1"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Sticky Header */}
        <header className="h-16 px-6 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between">
          <div className="text-xs font-mono text-zinc-500">
            Operations Clearance: <span className="font-bold text-amber-500 uppercase">{user?.role}</span>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="flex items-center gap-2 pl-3 border-l border-zinc-200 dark:border-zinc-800 text-xs">
              <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden flex items-center justify-center font-bold text-amber-500 font-mono">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="hidden sm:block text-left">
                <div className="font-semibold text-zinc-900 dark:text-white leading-tight">
                  {user?.name}
                </div>
                <div className="text-[10px] text-zinc-500">{user?.email}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}
