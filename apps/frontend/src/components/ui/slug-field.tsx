"use client";

import React from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlugFieldProps {
  /** The derived or current slug string */
  value: string;
  /** Label for the field (default: "Slug (Auto-generated)") */
  label?: string;
  /** Supporting text or error */
  error?: string;
  helperText?: string;
  /** Custom prefix inside the left badge (default: "/slug") */
  prefixBadge?: string;
  /** Custom placeholder when value is empty */
  placeholder?: string;
  /** Container CSS class */
  className?: string;
}

/**
 * SlugField Component
 *
 * Production-grade read-only slug preview:
 * - Parallel label with subtle lock indicator.
 * - Enclosed right-bordered badge showing the URL token prefix (e.g. "/slug").
 * - Read-only, select-all monospace text input for easy copying.
 * - Theme-consistent dark & light styling.
 */
export function SlugField({
  value,
  label = "Slug (Auto-generated)",
  error,
  helperText,
  prefixBadge = "/slug",
  placeholder = "auto-derived-slug",
  className,
}: SlugFieldProps) {
  return (
    <div className={cn("w-full space-y-1.5 text-left", className)}>
      {/* Parallel Label + Read-only Status */}
      <div className="flex items-center justify-between">
        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 select-none">
          {label}
        </label>
        <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400 dark:text-zinc-500 font-mono">
          <Lock className="h-3 w-3" />
          read-only
        </span>
      </div>

      {/* Boxed Field Container */}
      <div
        className={cn(
          "relative flex items-center w-full h-9.5 sm:h-10 rounded-xl",
          "bg-zinc-100/80 dark:bg-zinc-800/60 border text-xs sm:text-sm text-zinc-900 dark:text-zinc-100",
          "overflow-hidden shadow-2xs transition-colors",
          error
            ? "border-rose-500/80 text-rose-700 dark:text-rose-300"
            : "border-zinc-200 dark:border-zinc-800",
        )}
      >
        {/* Enclosed right-bordered prefix box */}
        <div className="h-full px-3 bg-zinc-200/70 dark:bg-zinc-800 border-r border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-xs font-mono font-medium text-zinc-600 dark:text-zinc-400 select-none shrink-0">
          {prefixBadge}
        </div>

        {/* Read-only input */}
        <input
          type="text"
          readOnly
          disabled
          tabIndex={-1}
          value={value}
          placeholder={placeholder}
          className="w-full h-full px-3.5 bg-transparent font-mono text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 outline-none cursor-default select-all"
        />

        {/* Lock indicator */}
        <div className="pr-3 text-zinc-400 dark:text-zinc-500 shrink-0">
          <Lock className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Error or Helper */}
      {error && (
        <p role="alert" className="text-xs text-rose-500 font-medium mt-1">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal">
          {helperText}
        </p>
      )}
    </div>
  );
}
