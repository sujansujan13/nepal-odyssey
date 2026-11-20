"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Laptop } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  /** Display variant: 'segmented' (default) shows all 3 options, 'icon' cycles on click */
  variant?: "segmented" | "icon";
  className?: string;
}

export function ThemeToggle({
  variant = "segmented",
  className,
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch between server and client theme
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={cn(
          variant === "segmented" ? "h-8 w-24" : "h-8 w-8",
          "rounded-lg bg-zinc-200/50 dark:bg-zinc-800/50 animate-pulse",
          className,
        )}
      />
    );
  }

  // Single cycle icon button
  if (variant === "icon") {
    const cycleTheme = () => {
      if (theme === "light") setTheme("dark");
      else if (theme === "dark") setTheme("system");
      else setTheme("light");
    };

    return (
      <button
        type="button"
        onClick={cycleTheme}
        aria-label="Toggle theme"
        title={`Current theme: ${theme} (click to cycle)`}
        className={cn(
          "h-8 w-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors",
          className,
        )}
      >
        {theme === "light" && <Sun className="h-4 w-4 text-amber-500" />}
        {theme === "dark" && <Moon className="h-4 w-4 text-purple-400" />}
        {theme === "system" && <Laptop className="h-4 w-4 text-emerald-500" />}
      </button>
    );
  }

  // Segmented 3-option control (Light, Dark, System)
  return (
    <div
      role="radiogroup"
      aria-label="Theme selector"
      className={cn(
        "inline-flex items-center gap-0.5 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-xs",
        className,
      )}
    >
      <button
        type="button"
        role="radio"
        aria-checked={theme === "light"}
        onClick={() => setTheme("light")}
        aria-label="Light theme"
        title="Light theme"
        className={cn(
          "p-1.5 rounded-md transition-all",
          theme === "light"
            ? "bg-white text-amber-500 shadow-sm"
            : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200",
        )}
      >
        <Sun className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={theme === "dark"}
        onClick={() => setTheme("dark")}
        aria-label="Dark theme"
        title="Dark theme"
        className={cn(
          "p-1.5 rounded-md transition-all",
          theme === "dark"
            ? "bg-zinc-800 text-purple-400 shadow-sm"
            : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200",
        )}
      >
        <Moon className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={theme === "system"}
        onClick={() => setTheme("system")}
        aria-label="System theme"
        title="Follow system preference"
        className={cn(
          "p-1.5 rounded-md transition-all",
          theme === "system"
            ? "bg-white dark:bg-zinc-800 text-emerald-500 shadow-sm"
            : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200",
        )}
      >
        <Laptop className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
