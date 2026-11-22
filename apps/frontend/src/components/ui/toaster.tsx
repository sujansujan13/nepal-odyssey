"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Toaster as SonnerToaster, toast } from "sonner";
import { cn } from "@/lib/utils";

export interface ToasterProps extends React.ComponentProps<typeof SonnerToaster> {}

/**
 * Toaster Component
 * 
 * Production-ready notification system powered by Sonner.
 * Pre-configured with the project's zinc & amber design system,
 * dark/light theme synchronization, custom card borders, and smooth stacking.
 */
export function Toaster({ className, ...props }: ToasterProps) {
  const { theme = "system" } = useTheme();

  return (
    <SonnerToaster
      theme={theme as ToasterProps["theme"]}
      className={cn("toaster group", className)}
      position="bottom-right"
      closeButton
      expand={false}
      gap={8}
      toastOptions={{
        classNames: {
          toast: cn(
            "group toast",
            "group-[.toaster]:bg-white group-[.toaster]:dark:bg-zinc-900",
            "group-[.toaster]:text-zinc-900 group-[.toaster]:dark:text-zinc-100",
            "group-[.toaster]:border group-[.toaster]:border-zinc-200 group-[.toaster]:dark:border-zinc-800",
            "group-[.toaster]:shadow-2xl group-[.toaster]:shadow-zinc-950/10 group-[.toaster]:dark:shadow-black/50",
            "group-[.toaster]:rounded-2xl group-[.toaster]:p-4 group-[.toaster]:text-xs group-[.toaster]:font-sans",
          ),
          title: "font-semibold text-xs text-zinc-900 dark:text-zinc-100",
          description: "text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed",
          actionButton: cn(
            "group-[.toast]:bg-amber-500 group-[.toast]:hover:bg-amber-400",
            "group-[.toast]:text-zinc-950 group-[.toast]:font-bold group-[.toast]:text-xs",
            "group-[.toast]:rounded-xl group-[.toast]:px-3 group-[.toast]:py-1.5 transition-colors",
          ),
          cancelButton: cn(
            "group-[.toast]:bg-zinc-100 group-[.toast]:dark:bg-zinc-800",
            "group-[.toast]:text-zinc-600 group-[.toast]:dark:text-zinc-400",
            "group-[.toast]:rounded-xl group-[.toast]:px-3 group-[.toast]:py-1.5 transition-colors text-xs",
          ),
          closeButton: cn(
            "group-[.toast]:bg-white group-[.toast]:dark:bg-zinc-900",
            "group-[.toast]:border group-[.toast]:border-zinc-200 group-[.toast]:dark:border-zinc-800",
            "group-[.toast]:text-zinc-400 group-[.toast]:hover:text-zinc-900 group-[.toast]:dark:hover:text-white",
          ),
          success: cn(
            "group-[.toaster]:border-emerald-500/30 group-[.toaster]:bg-white dark:group-[.toaster]:bg-zinc-900",
            "!text-emerald-700 dark:!text-emerald-400",
          ),
          error: cn(
            "group-[.toaster]:border-rose-500/30 group-[.toaster]:bg-white dark:group-[.toaster]:bg-zinc-900",
            "!text-rose-700 dark:!text-rose-400",
          ),
          info: cn(
            "group-[.toaster]:border-amber-500/30 group-[.toaster]:bg-white dark:group-[.toaster]:bg-zinc-900",
            "!text-amber-700 dark:!text-amber-400",
          ),
          warning: cn(
            "group-[.toaster]:border-amber-500/40 group-[.toaster]:bg-white dark:group-[.toaster]:bg-zinc-900",
            "!text-amber-800 dark:!text-amber-300",
          ),
        },
      }}
      {...props}
    />
  );
}

export { toast };
