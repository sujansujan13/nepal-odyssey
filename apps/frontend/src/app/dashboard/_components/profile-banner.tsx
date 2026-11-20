"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  User as UserIcon,
  RefreshCw,
  Camera,
  Crown,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAssetUrl } from "@/lib/api/upload.api";
import { AvatarUploadModal } from "./avatar-upload-modal";
import type { User } from "@starter/types";

interface ProfileBannerProps {
  user: User;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function ProfileBanner({
  user,
  isRefreshing,
  onRefresh,
}: ProfileBannerProps) {
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const resolvedAvatarUrl = user.avatarUrl ? getAssetUrl(user.avatarUrl) : "";

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white/80 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 shadow-sm backdrop-blur-xs">
        <div className="flex items-center gap-4 min-w-0">
          {/* Avatar Container with Hoverable Camera Trigger */}
          <button
            type="button"
            onClick={() => setIsAvatarModalOpen(true)}
            className="group relative h-16 w-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/80 overflow-hidden flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all hover:border-emerald-500/60"
            title="Click to update avatar"
            aria-label="Update avatar"
          >
            {resolvedAvatarUrl ? (
              <Image
                src={resolvedAvatarUrl}
                alt={user.name}
                fill
                sizes="64px"
                className="object-cover transition-transform group-hover:scale-105"
                unoptimized
              />
            ) : (
              <UserIcon className="h-7 w-7 text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200 transition-colors" />
            )}

            {/* Hover Camera Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white backdrop-blur-[2px]">
              <Camera className="h-4 w-4 text-emerald-400 mb-0.5" />
              <span className="text-[9px] font-medium tracking-wide">Edit</span>
            </div>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white truncate">
                {user.name}
              </h1>
              {user.role === "superadmin" ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/10 border border-violet-500/30 text-violet-700 dark:text-violet-300 shadow-sm shadow-violet-500/10">
                  <Crown className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" /> Superadmin
                </span>
              ) : user.role === "admin" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400">
                  <ShieldCheck className="h-3 w-3" /> Admin
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
                  Member
                </span>
              )}
              {user.isActive ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />{" "}
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 dark:bg-rose-400" />{" "}
                  Inactive
                </span>
              )}
              {user.isEmailVerified ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="h-3 w-3" /> Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                  <ShieldAlert className="h-3 w-3" /> Unverified
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          {user.role === "superadmin" && (
            <Link href="/superadmin">
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-violet-500/40 bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 font-medium transition-all shadow-sm"
              >
                <Terminal className="h-3.5 w-3.5 mr-1.5 text-violet-600 dark:text-violet-400" />
                Root Enclave
              </Button>
            </Link>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAvatarModalOpen(true)}
            className="text-xs"
          >
            <Camera className="h-3.5 w-3.5 mr-1.5 text-zinc-400" /> Change Avatar
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            isLoading={isRefreshing}
            className="text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Sync Profile
          </Button>
        </div>
      </div>

      {/* Avatar Upload Dialog */}
      <AvatarUploadModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatarUrl={user.avatarUrl}
        userName={user.name}
      />
    </>
  );
}
