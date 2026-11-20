"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  User as UserIcon,
  LogOut,
  ChevronDown,
  ExternalLink,
  Crown,
  Activity,
  Users,
  Loader2,
} from "lucide-react";
import { getAssetUrl } from "@/lib/api/upload.api";

export interface SuperadminUserDropdownProps {
  userName: string;
  userEmail: string;
  userAvatarUrl?: string | null;
  isLoggingOut: boolean;
  onLogout: () => void;
}

/**
 * SuperadminUserDropdown Component
 * 
 * Privileged operator profile popover.
 * - Displays cryptographic root claims and operator badge.
 * - Features an elegant "Exit to Consumer App" bridge button.
 * - Fast access to telemetry and directory.
 * - Emergency enclave sign-out.
 */
export function SuperadminUserDropdown({
  userName,
  userEmail,
  userAvatarUrl,
  isLoggingOut,
  onLogout,
}: SuperadminUserDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const resolvedAvatarUrl = userAvatarUrl ? getAssetUrl(userAvatarUrl) : "";

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Close dropdown on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Root Operator Menu"
        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 cursor-pointer"
      >
        <div className="relative h-8 w-8 rounded-full overflow-hidden bg-purple-600/10 dark:bg-purple-900/30 border border-purple-500/40 flex items-center justify-center shrink-0">
          {resolvedAvatarUrl ? (
            <Image
              src={resolvedAvatarUrl}
              alt={userName}
              fill
              sizes="32px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <Crown className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          )}
        </div>

        {/* User name on larger viewports */}
        <div className="hidden sm:flex flex-col text-left pr-1 min-w-0">
          <span className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[130px]">
            {userName}
          </span>
          <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 truncate">
            ROOT OPERATOR
          </span>
        </div>

        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu Popover */}
      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-950/10 dark:shadow-black/50 z-50 p-2 animate-in fade-in zoom-in-95 duration-150 origin-top-right focus:outline-none"
        >
          {/* Header Section: Identity & Root Badge */}
          <div className="px-3 py-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-full overflow-hidden bg-purple-600/10 dark:bg-purple-900/30 border border-purple-500/40 flex items-center justify-center shrink-0">
                {resolvedAvatarUrl ? (
                  <Image
                    src={resolvedAvatarUrl}
                    alt={userName}
                    fill
                    sizes="40px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <Crown className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {userName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
                  {userEmail}
                </p>
              </div>
            </div>

            <div className="mt-2.5 flex items-center">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 border border-purple-500/30 text-purple-700 dark:text-purple-300">
                <Crown className="h-3 w-3 text-purple-600 dark:text-purple-400" />
                Root Privileged Session
              </span>
            </div>
          </div>

          {/* Quick Exit to Consumer App Button */}
          <div className="p-1.5 border-b border-slate-100 dark:border-slate-800/80">
            <Link
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold bg-purple-500/10 dark:bg-purple-950/40 border border-purple-500/30 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 transition-all group"
            >
              <span className="flex items-center gap-2">
                <ExternalLink className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
                <span>Exit to Dashboard</span>
              </span>
              <span className="text-[10px] font-mono opacity-70">App &rarr;</span>
            </Link>
          </div>

          {/* Enclave Navigation Links */}
          <div className="py-1.5 space-y-0.5">
            <Link
              href="/superadmin"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            >
              <Activity className="h-4 w-4 text-purple-500" />
              <span>Platform Telemetry</span>
            </Link>

            <Link
              href="/superadmin/users"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
            >
              <Users className="h-4 w-4 text-purple-500" />
              <span>User &amp; Role Directory</span>
            </Link>
          </div>

          {/* Emergency Exit / Logout */}
          <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isLoggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span>{isLoggingOut ? "Terminating session..." : "Exit Enclave & Sign Out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
