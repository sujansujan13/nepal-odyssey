"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import { usePermission } from "@/hooks/use-permission";
import {
  DASHBOARD_NAV_GROUPS,
  filterNavGroupsByPermissions,
  isNavItemActive,
  type NavItem,
} from "./dashboard-nav.config";

/**
 * DashboardSidebar Component
 * 
 * Production-grade desktop collapsible sidebar for the authenticated dashboard.
 * - Smooth CSS width transition: w-64 (expanded) <-> w-16 (compact rail).
 * - Floats a circular edge toggle button layered above the main canvas (z-50).
 * - Pixel-aligned icon baselines with cohesive intra-group and inter-group spacing.
 * - In collapsed rail mode, renders instant CSS tooltips on hover for icon identification.
 */
export function DashboardSidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleCollapse } = useSidebar();
  const { can, role } = usePermission();

  // Filter groups based on the operator's actual permissions and role
  const authorizedGroups = filterNavGroupsByPermissions(
    DASHBOARD_NAV_GROUPS,
    can,
    role,
  );

  return (
    <aside
      aria-label="Dashboard Sidebar"
      className={cn(
        "relative hidden md:flex flex-col border-r border-zinc-200 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md transition-all duration-300 ease-in-out shrink-0 sticky top-0 h-screen select-none z-40",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* 1. Sidebar Header (Brand & Logo) */}
      <div
        className={cn(
          "h-16 flex items-center border-b border-zinc-200 dark:border-zinc-800/80 shrink-0",
          isCollapsed ? "justify-center px-0" : "px-3",
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-2.5 min-w-0 overflow-hidden group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-xl",
            isCollapsed ? "justify-center p-1" : "px-2 py-1.5 w-full",
          )}
          title="Dashboard Home"
        >
          {/* Brand Icon Mark */}
          <div className="h-8 w-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 font-serif font-bold text-xs shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            NO
          </div>

          {/* Brand Titles (Expanded only) */}
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 animate-in fade-in duration-200">
              <span className="font-serif font-bold tracking-tight text-zinc-900 dark:text-white text-sm truncate leading-tight">
                Nepal Odyssey
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 truncate">
                Expedition Studio
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* 2. Floating Edge Toggle Arrow (z-50 guarantees full circle above adjacent canvas) */}
      <button
        type="button"
        onClick={toggleCollapse}
        aria-label={isCollapsed ? "Expand sidebar (Cmd+B)" : "Collapse sidebar (Cmd+B)"}
        title={isCollapsed ? "Expand sidebar (Cmd+B)" : "Collapse sidebar (Cmd+B)"}
        className="absolute -right-3.5 top-5 h-7 w-7 min-w-7 min-h-7 aspect-square rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 shadow-md shadow-zinc-900/10 dark:shadow-black/40 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all z-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        {isCollapsed ? (
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
        )}
      </button>

      {/* 3. Scrollable Navigation Menu Area */}
      <div
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden pt-6 sm:pt-8 pb-4 space-y-5 no-scrollbar",
          isCollapsed ? "px-2" : "px-3",
        )}
      >
        {authorizedGroups.map((group) => (
          <div key={group.id} className="space-y-1">
            {/* Section Category Title / Divider */}
            {isCollapsed ? (
              <div className="h-px bg-zinc-200 dark:bg-zinc-800/80 my-2.5 mx-2" />
            ) : (
              <div className="px-2.5 pb-1 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider animate-in fade-in duration-150">
                {group.title}
              </div>
            )}

            {/* Navigation Leaf Links with tight cohesive gap */}
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <SidebarItem
                  key={item.href}
                  item={item}
                  isActive={isNavItemActive(item, pathname)}
                  isCollapsed={isCollapsed}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* 4. Sidebar Bottom Hint Footer */}
      {!isCollapsed && (
        <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800/80 text-[11px] text-zinc-400 dark:text-zinc-500 flex items-center justify-between shrink-0 animate-in fade-in duration-200">
          <span>Toggle sidebar</span>
          <kbd className="px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            ⌘B
          </kbd>
        </div>
      )}
    </aside>
  );
}

interface SidebarItemProps {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
}

/**
 * Individual sidebar link supporting active indicators, badge rendering,
 * and floating CSS tooltip when collapsed into rail mode.
 */
function SidebarItem({ item, isActive, isCollapsed }: SidebarItemProps) {
  const Icon = item.icon;

  return (
    <li className="relative group">
      <Link
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noreferrer" : undefined}
        className={cn(
          "flex items-center gap-2.5 rounded-lg transition-all duration-150 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
          isCollapsed
            ? "justify-center h-9 w-9 mx-auto p-0"
            : "px-2.5 py-2 w-full",
          isActive
            ? "bg-amber-500/10 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 font-semibold shadow-xs"
            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/60",
        )}
      >
        {/* Leading Icon */}
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            isActive
              ? "text-amber-600 dark:text-amber-400"
              : "text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200",
          )}
        />

        {/* Text Label & Badge (Only in expanded mode) */}
        {!isCollapsed && (
          <div className="flex items-center justify-between flex-1 min-w-0">
            <span className="truncate">{item.label}</span>

            {/* Optional Status Badge */}
            {item.badge && (
              <span
                className={cn(
                  "ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 tracking-wide",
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
          </div>
        )}
      </Link>

      {/* Floating Tooltip (Visible on hover ONLY when collapsed) */}
      {isCollapsed && (
        <div
          role="tooltip"
          className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white dark:text-zinc-100 text-[11px] font-medium shadow-lg shadow-black/20 whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 flex items-center gap-1.5"
        >
          <span>{item.label}</span>
          {item.badge && (
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-700 text-zinc-200 font-semibold">
              {item.badge}
            </span>
          )}
        </div>
      )}
    </li>
  );
}
