"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  User as UserIcon,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Smartphone,
  KeyRound,
  ShieldCheck,
  Crown,
  Terminal,
  Loader2,
} from "lucide-react";
import { getAssetUrl } from "@/lib/api/upload.api";

export interface UserNavDropdownProps {
  userName: string;
  userEmail: string;
  userAvatarUrl?: string | null;
  userRole?: string;
  isLoggingOut: boolean;
  onLogout: () => void;
}

/**
 * UserNavDropdown Component
 * 
 * Accessible dropdown menu triggered by the user avatar/profile button in the top navigation.
 * Displays profile credentials, role status, quick navigational links, and the logout action.
 * Structured with extensible sections for adding future settings or preferences.
 */
export function UserNavDropdown({
  userName,
  userEmail,
  userAvatarUrl,
  userRole,
  isLoggingOut,
  onLogout,
}: UserNavDropdownProps) {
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

  const handleItemClick = () => {
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="User account menu"
        className="flex items-center gap-2 p-1 rounded-full sm:rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        <div className="relative h-8 w-8 rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center shrink-0">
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
            <UserIcon className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
          )}
        </div>

        {/* User name on larger viewports */}
        <div className="hidden sm:flex flex-col text-left pr-1 min-w-0">
          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate max-w-[120px]">
            {userName}
          </span>
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400 capitalize truncate">
            {userRole || "Member"}
          </span>
        </div>

        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu Modal / Popover */}
      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-900/10 dark:shadow-black/40 z-50 p-2 animate-in fade-in zoom-in-95 duration-150 origin-top-right focus:outline-none"
        >
          {/* Header Section: Identity & Role Badge */}
          <div className="px-3 py-3 border-b border-zinc-100 dark:border-zinc-800/80">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center shrink-0">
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
                  <UserIcon className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
                  {userName}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {userEmail}
                </p>
              </div>
            </div>

            {/* Role indicator pill */}
            <div className="mt-2.5 flex items-center">
              {userRole === "superadmin" ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/10 border border-violet-500/30 text-violet-700 dark:text-violet-300">
                  <Crown className="h-3 w-3 text-violet-600 dark:text-violet-400" />
                  Superadmin Enclave
                </span>
              ) : userRole === "admin" ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400">
                  <ShieldCheck className="h-3 w-3" />
                  Administrator
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
                  Standard Member
                </span>
              )}
            </div>
          </div>

          {/* Navigation Links Group */}
          <div className="py-1.5 space-y-0.5">
            <Link
              href="/dashboard"
              onClick={handleItemClick}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
            >
              <LayoutDashboard className="h-4 w-4 text-zinc-400" />
              <span>Dashboard Overview</span>
            </Link>

            <Link
              href="/dashboard/sessions"
              onClick={handleItemClick}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
            >
              <Smartphone className="h-4 w-4 text-zinc-400" />
              <span>Active Sessions</span>
            </Link>

            <Link
              href="/dashboard/security"
              onClick={handleItemClick}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
            >
              <KeyRound className="h-4 w-4 text-zinc-400" />
              <span>Connected Accounts</span>
            </Link>

            {/* Privileged Shortcut for Superadmin */}
            {userRole === "superadmin" && (
              <Link
                href="/superadmin"
                onClick={handleItemClick}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-500/10 transition-colors border border-violet-500/20"
              >
                <Terminal className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                <span>Root Command Enclave</span>
              </Link>
            )}
          </div>

          {/* Sign Out Action */}
          <div className="pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80">
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => {
                setIsOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50"
            >
              {isLoggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
