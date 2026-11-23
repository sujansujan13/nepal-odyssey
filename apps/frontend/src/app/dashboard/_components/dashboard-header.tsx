"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ChevronRight } from "lucide-react";
import { SystemStatusPill } from "@/components/dashboard/system-status-pill";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useSidebar } from "@/hooks/use-sidebar";
import { UserNavDropdown } from "./user-nav-dropdown";
import { DashboardMobileDrawer } from "./dashboard-mobile-drawer";

interface DashboardHeaderProps {
  userName: string;
  userEmail: string;
  userAvatarUrl?: string | null;
  userRole?: string;
  isLoggingOut: boolean;
  onLogout: () => void;
}

/**
 * Returns a human-friendly title for the current route segment.
 */
function getBreadcrumbTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Overview";
  if (pathname === "/dashboard/tours/create") return "Add New Tour";
  if (pathname.startsWith("/dashboard/tours/") && pathname.endsWith("/edit")) return "Edit Tour";
  if (pathname.startsWith("/dashboard/tours")) return "Tours";
  if (pathname === "/dashboard/destinations/create") return "Add Destination";
  if (pathname.startsWith("/dashboard/destinations/") && pathname.endsWith("/edit")) return "Edit Destination";
  if (pathname.startsWith("/dashboard/destinations")) return "Destinations";
  if (pathname.startsWith("/dashboard/bookings")) return "Bookings";
  if (pathname.startsWith("/dashboard/inquiries")) return "Inquiries";
  if (pathname === "/dashboard/blogs/create") return "Write New Blog";
  if (pathname.startsWith("/dashboard/blogs/") && pathname.endsWith("/edit")) return "Edit Blog";
  if (pathname.startsWith("/dashboard/blogs")) return "Blogs";
  if (pathname.startsWith("/dashboard/sessions")) return "Active Sessions";
  if (pathname.startsWith("/dashboard/security")) return "Connected Accounts";
  if (pathname.startsWith("/dashboard/admin")) return "Tenant Admin";
  if (pathname.startsWith("/superadmin")) return "Root Enclave";
  return "Console";
}

/**
 * Modernized DashboardHeader Component
 * 
 * Sticky top navigation bar above the main content canvas.
 * - Mobile (< md): Displays hamburger menu button and brand logo.
 * - Desktop (>= md): Displays breadcrumb showing current section context.
 * - Right Side: Live system health pill, theme toggle, and interactive user dropdown.
 * - Renders DashboardMobileDrawer for seamless mobile navigation.
 */
export function DashboardHeader({
  userName,
  userEmail,
  userAvatarUrl,
  userRole,
  isLoggingOut,
  onLogout,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const { toggleMobile } = useSidebar();
  const currentTitle = getBreadcrumbTitle(pathname);

  return (
    <>
      {/* Mobile Off-Canvas Navigation Sheet */}
      <DashboardMobileDrawer />

      <header className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30 transition-colors h-16 shrink-0">
        <div className="w-full h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Mobile Hamburger Trigger + Breadcrumbs */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={toggleMobile}
              aria-label="Open mobile navigation"
              className="md:hidden p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Mobile Brand Logo (Visible only on < md because sidebar is hidden) */}
            <Link
              href="/dashboard"
              className="flex md:hidden items-center gap-2 min-w-0"
            >
              <div className="h-7 w-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 font-serif font-bold text-xs shrink-0">
                NO
              </div>
              <span className="font-serif font-bold text-zinc-900 dark:text-white text-sm truncate">
                Nepal Odyssey
              </span>
            </Link>

            {/* Desktop Breadcrumb Hierarchy (Visible on >= md) */}
            <nav
              aria-label="Breadcrumbs"
              className="hidden md:flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              <Link
                href="/dashboard"
                className="hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                Dashboard
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
              <span className="text-zinc-900 dark:text-white font-semibold">
                {currentTitle}
              </span>
            </nav>
          </div>

          {/* Right: Health Status, Theme Switcher & User Account Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <SystemStatusPill />
            <ThemeToggle />

            <UserNavDropdown
              userName={userName}
              userEmail={userEmail}
              userAvatarUrl={userAvatarUrl}
              userRole={userRole}
              isLoggingOut={isLoggingOut}
              onLogout={onLogout}
            />
          </div>
        </div>
      </header>
    </>
  );
}
