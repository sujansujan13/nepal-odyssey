"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import { usePermission } from "@/hooks/use-permission";
import {
  DASHBOARD_NAV_GROUPS,
  filterNavGroupsByPermissions,
  isNavItemActive,
} from "./dashboard-nav.config";

/**
 * DashboardMobileDrawer Component
 * 
 * Accessible off-canvas slide-over drawer for mobile/tablet screens (< md).
 * - Full-height sheet sliding in from the left.
 * - Backdrop blur overlay with outside-click dismiss.
 * - Keyboard Escape listener for seamless accessibility.
 * - Categorized navigation groups with RBAC permission pruning.
 */
export function DashboardMobileDrawer() {
  const pathname = usePathname();
  const { isMobileOpen, closeMobile } = useSidebar();
  const { can, role } = usePermission();

  const authorizedGroups = filterNavGroupsByPermissions(
    DASHBOARD_NAV_GROUPS,
    can,
    role,
  );

  // Close drawer on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isMobileOpen) {
        closeMobile();
      }
    }

    if (isMobileOpen) {
      window.addEventListener("keydown", handleKeyDown);
      // Prevent body scrolling while modal drawer is open
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isMobileOpen, closeMobile]);

  if (!isMobileOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* 1. Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={closeMobile}
        aria-hidden="true"
      />

      {/* 2. Slide-Over Off-Canvas Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation"
        className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col z-50 animate-in slide-in-from-left duration-200"
      >
        {/* Drawer Header (Logo, Brand & Close Button) */}
        <div className="h-16 px-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <Link
            href="/dashboard"
            onClick={closeMobile}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 dark:text-emerald-400 font-mono font-bold text-sm shrink-0">
              EX
            </div>
            <span className="font-semibold tracking-tight text-zinc-900 dark:text-white text-sm truncate">
              express-mongo
            </span>
          </Link>

          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close navigation"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {authorizedGroups.map((group) => (
            <div key={group.id} className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                {group.title}
              </div>

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(item, pathname);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeMobile}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                          active
                            ? "bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold"
                            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/60",
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-zinc-400",
                          )}
                        />
                        <span className="truncate flex-1">{item.label}</span>

                        {item.badge && (
                          <span
                            className={cn(
                              "text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0",
                              item.badgeVariant === "purple"
                                ? "bg-violet-500/10 border border-violet-500/30 text-violet-700 dark:text-violet-300"
                                : item.badgeVariant === "success"
                                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
                                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400",
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Drawer Bottom Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-400 dark:text-zinc-500 font-mono text-center">
          express-mongo-next-starter
        </div>
      </div>
    </div>
  );
}
