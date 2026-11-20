"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import { SUPERADMIN_NAV_GROUPS } from "./superadmin-nav.config";

/**
 * SuperadminMobileDrawer Component
 * 
 * Off-canvas slide-over drawer for superadmin mobile/tablet screens (< md).
 */
export function SuperadminMobileDrawer() {
  const pathname = usePathname();
  const { isMobileOpen, closeMobile } = useSidebar();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isMobileOpen) {
        closeMobile();
      }
    }

    if (isMobileOpen) {
      window.addEventListener("keydown", handleKeyDown);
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
      {/* Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={closeMobile}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Root Navigation"
        className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col z-50 animate-in slide-in-from-left duration-200"
      >
        {/* Drawer Header */}
        <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <Link
            href="/superadmin"
            onClick={closeMobile}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="h-8 w-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 font-mono font-bold text-xs shrink-0">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="font-semibold tracking-tight text-slate-900 dark:text-white text-sm truncate">
              Root Console
            </span>
          </Link>

          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close navigation"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {SUPERADMIN_NAV_GROUPS.map((group) => (
            <div key={group.id} className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {group.title}
              </div>

              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/superadmin"
                      ? pathname === "/superadmin"
                      : pathname.startsWith(item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeMobile}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                          isActive
                            ? "bg-purple-500/10 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 font-semibold border border-purple-500/30"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900/60",
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive
                              ? "text-purple-600 dark:text-purple-400"
                              : "text-slate-400",
                          )}
                        />
                        <span className="truncate flex-1">{item.label}</span>

                        {item.badge && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 bg-purple-500/10 border border-purple-500/30 text-purple-700 dark:text-purple-300">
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
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-400 dark:text-slate-500 font-mono text-center">
          Zero-Trust Root Enclave
        </div>
      </div>
    </div>
  );
}
