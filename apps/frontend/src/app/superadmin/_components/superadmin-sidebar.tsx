"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import {
  SUPERADMIN_NAV_GROUPS,
  type SuperadminNavItem,
} from "./superadmin-nav.config";

/**
 * SuperadminSidebar Component
 * 
 * Collapsible command-center sidebar for the superadmin root enclave.
 * - Width transition: w-64 (expanded) <-> w-16 (compact rail).
 * - Full-circle edge toggle arrow (z-50).
 * - Synchronized horizontal alignment with main window cards (pt-6 sm:pt-8).
 * - Supports theme switching (light / dark).
 */
export function SuperadminSidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleCollapse } = useSidebar();

  return (
    <aside
      aria-label="Superadmin Command Sidebar"
      className={cn(
        "relative hidden md:flex flex-col border-r border-slate-200 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md transition-all duration-300 ease-in-out shrink-0 sticky top-0 h-screen select-none z-40",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* 1. Sidebar Brand Header */}
      <div
        className={cn(
          "h-16 flex items-center border-b border-slate-200 dark:border-slate-800/80 shrink-0",
          isCollapsed ? "justify-center px-0" : "px-3",
        )}
      >
        <Link
          href="/superadmin"
          className={cn(
            "flex items-center gap-2.5 min-w-0 overflow-hidden group focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded-lg",
            isCollapsed ? "justify-center p-1" : "px-2 py-1.5 w-full",
          )}
          title="Root Console Home"
        >
          <div className="h-8 w-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 font-mono font-bold text-xs shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            <Terminal className="h-4 w-4" />
          </div>

          {!isCollapsed && (
            <div className="flex flex-col min-w-0 animate-in fade-in duration-200">
              <span className="font-semibold tracking-tight text-slate-900 dark:text-white text-sm truncate leading-tight">
                Root Console
              </span>
              <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 truncate">
                Zero-Trust Enclave
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* 2. Floating Edge Toggle Arrow */}
      <button
        type="button"
        onClick={toggleCollapse}
        aria-label={isCollapsed ? "Expand sidebar (Cmd+B)" : "Collapse sidebar (Cmd+B)"}
        title={isCollapsed ? "Expand sidebar (Cmd+B)" : "Collapse sidebar (Cmd+B)"}
        className="absolute -right-3.5 top-5 h-7 w-7 min-w-7 min-h-7 aspect-square rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-md shadow-slate-950/10 dark:shadow-black/50 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-all z-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
      >
        {isCollapsed ? (
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
        )}
      </button>

      {/* 3. Scrollable Navigation Menu Area (Aligned horizontally with pt-6 sm:pt-8) */}
      <div
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden pt-6 sm:pt-8 pb-4 space-y-5 no-scrollbar",
          isCollapsed ? "px-2" : "px-3",
        )}
      >
        {SUPERADMIN_NAV_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1">
            {/* Section Category Title / Divider */}
            {isCollapsed ? (
              <div className="h-px bg-slate-200 dark:bg-slate-800/80 my-2.5 mx-2" />
            ) : (
              <div className="px-2.5 pb-1 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider animate-in fade-in duration-150">
                {group.title}
              </div>
            )}

            {/* Navigation Leaf Links */}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  item.href === "/superadmin"
                    ? pathname === "/superadmin"
                    : pathname.startsWith(item.href);

                return (
                  <SuperadminSidebarItem
                    key={item.href}
                    item={item}
                    isActive={isActive}
                    isCollapsed={isCollapsed}
                  />
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* 4. Bottom Hint Footer */}
      {!isCollapsed && (
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800/80 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between shrink-0 animate-in fade-in duration-200">
          <span>Toggle sidebar</span>
          <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 font-mono text-[10px] text-slate-500 dark:text-slate-400">
            ⌘B
          </kbd>
        </div>
      )}
    </aside>
  );
}

interface SuperadminSidebarItemProps {
  item: SuperadminNavItem;
  isActive: boolean;
  isCollapsed: boolean;
}

function SuperadminSidebarItem({
  item,
  isActive,
  isCollapsed,
}: SuperadminSidebarItemProps) {
  const Icon = item.icon;

  return (
    <li className="relative group">
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-2.5 rounded-lg transition-all duration-150 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500",
          isCollapsed
            ? "justify-center h-9 w-9 mx-auto p-0"
            : "px-2.5 py-2 w-full",
          isActive
            ? "bg-purple-500/10 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 font-semibold shadow-xs border border-purple-500/30"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60",
        )}
      >
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            isActive
              ? "text-purple-600 dark:text-purple-400"
              : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200",
          )}
        />

        {!isCollapsed && (
          <div className="flex items-center justify-between flex-1 min-w-0">
            <span className="truncate">{item.label}</span>

            {item.badge && (
              <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 tracking-wide bg-purple-500/10 border border-purple-500/30 text-purple-700 dark:text-purple-300">
                {item.badge}
              </span>
            )}
          </div>
        )}
      </Link>

      {/* Floating Tooltip in Collapsed Mode */}
      {isCollapsed && (
        <div
          role="tooltip"
          className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-slate-800 dark:text-slate-100 text-[11px] font-medium shadow-lg shadow-black/20 whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 flex items-center gap-1.5"
        >
          <span>{item.label}</span>
          {item.badge && (
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 font-semibold">
              {item.badge}
            </span>
          )}
        </div>
      )}
    </li>
  );
}
