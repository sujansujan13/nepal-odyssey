"use client";

import React from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme/theme-toggle";

/**
 * PublicHeader Component
 * 
 * Top navigation bar displayed on the public landing page.
 * Includes branding logo, theme switcher, and direct authentication entry points.
 */
export function PublicHeader() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800/80 backdrop-blur-md sticky top-0 z-50 bg-white/80 dark:bg-zinc-950/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo & Title */}
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 dark:text-emerald-400 font-mono font-bold text-sm shrink-0">
            EX
          </div>
          <span className="font-semibold tracking-tight text-zinc-900 dark:text-white text-sm sm:text-base truncate">
            <span className="hidden sm:inline">express-mongo-next-starter</span>
            <span className="inline sm:hidden font-mono">starter</span>
          </span>
        </Link>

        {/* Action Controls & Navigation Links */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium shrink-0">
          <ThemeToggle />
          <Link
            href="/login"
            className="px-3 sm:px-4 py-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="px-3 sm:px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold hover:bg-emerald-400 transition-all shadow-sm shadow-emerald-500/20"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
