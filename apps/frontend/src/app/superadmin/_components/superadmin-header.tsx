"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ChevronRight, ShieldAlert, Terminal } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useSidebar } from "@/hooks/use-sidebar";
import { SuperadminUserDropdown } from "./superadmin-user-dropdown";
import { SuperadminMobileDrawer } from "./superadmin-mobile-drawer";

interface SuperadminHeaderProps {
  userName: string;
  userEmail: string;
  userAvatarUrl?: string | null;
  isLoggingOut: boolean;
  onLogout: () => void;
}

function getBreadcrumbTitle(pathname: string): string {
  if (pathname === "/superadmin") return "Platform Telemetry";
  if (pathname.startsWith("/superadmin/users")) return "User & Role Directory";
  return "Command Enclave";
}

/**
 * SuperadminHeader Component
 * 
 * Sticky top navigation bar for the Superadmin Control Enclave.
 * - Upper Security Ribbon: Informs operators of zero-trust privilege claims.
 * - Primary Bar: Mobile hamburger trigger, contextual breadcrumbs, theme toggle,
 *   and the interactive root operator profile dropdown featuring the "Exit to Dashboard" option.
 */
export function SuperadminHeader({
  userName,
  userEmail,
  userAvatarUrl,
  isLoggingOut,
  onLogout,
}: SuperadminHeaderProps) {
  const pathname = usePathname();
  const { toggleMobile } = useSidebar();
  const currentTitle = getBreadcrumbTitle(pathname);

  return (
    <>
      {/* Mobile Off-Canvas Drawer */}
      <SuperadminMobileDrawer />

      <header className="sticky top-0 z-30 shrink-0">
        {/* Top Zero-Trust Security Ribbon */}
        <div className="bg-gradient-to-r from-purple-900/30 via-slate-900/50 to-indigo-900/30 dark:from-purple-950 dark:via-slate-900 dark:to-indigo-950 border-b border-purple-500/20 px-4 py-1 text-[11px] text-purple-700 dark:text-purple-300 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <ShieldAlert className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span className="font-mono tracking-tight font-medium truncate">
              SUPERADMIN PRIVILEGED CONTROL PLANE — Zero-Trust Operations Active
            </span>
            <span className="ml-auto hidden sm:inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              NODE ENCLAVE ONLINE
            </span>
          </div>
        </div>

        {/* Primary Command Navigation Bar */}
        <div className="border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md h-16 transition-colors">
          <div className="w-full h-full px-4 sm:px-6 flex items-center justify-between gap-3">
            {/* Left: Mobile Trigger + Breadcrumbs */}
            <div className="flex items-center gap-3 min-w-0">
              {/* Mobile Hamburger Button */}
              <button
                type="button"
                onClick={toggleMobile}
                aria-label="Open root navigation"
                className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Mobile Brand Logo */}
              <Link
                href="/superadmin"
                className="flex md:hidden items-center gap-2 min-w-0"
              >
                <div className="h-7 w-7 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 font-mono font-bold text-xs shrink-0">
                  <Terminal className="h-3.5 w-3.5" />
                </div>
                <span className="font-semibold text-slate-900 dark:text-white text-sm truncate">
                  Root Console
                </span>
              </Link>

              {/* Desktop Breadcrumbs */}
              <nav
                aria-label="Enclave Breadcrumbs"
                className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                <Link
                  href="/superadmin"
                  className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                >
                  Root Enclave
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-slate-900 dark:text-white font-semibold">
                  {currentTitle}
                </span>
              </nav>
            </div>

            {/* Right: Theme Toggle & Root Operator Dropdown */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <ThemeToggle />

              <SuperadminUserDropdown
                userName={userName}
                userEmail={userEmail}
                userAvatarUrl={userAvatarUrl}
                isLoggingOut={isLoggingOut}
                onLogout={onLogout}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
