import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type BatchActionBarVariant = "adaptive" | "inverted" | "glass";

export interface BatchActionBarProps {
  /** Total number of currently selected items */
  selectedCount: number;
  /** Singular label for the selected entity (e.g. "tour", "article") */
  itemLabel?: string;
  /** Callback fired when the user clicks the clear/deselect button */
  onClear: () => void;
  /** Action buttons rendered inside the bar */
  children: React.ReactNode;
  /**
   * Theme configuration variant:
   * - "adaptive" (default): Synchronizes automatically with light and dark mode.
   * - "inverted": High-contrast solid command dock (dark surface in all modes).
   * - "glass": Ultra-translucent modern glassmorphism effect.
   */
  variant?: BatchActionBarVariant;
  /** Optional custom class name overrides */
  className?: string;
}

/**
 * Variant style configurations adhering to the app's zinc design system.
 */
const variantStyles: Record<
  BatchActionBarVariant,
  {
    container: string;
    badge: string;
    divider: string;
    label: string;
    closeBtn: string;
  }
> = {
  adaptive: {
    container:
      "bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-zinc-100 border-zinc-300 dark:border-zinc-800 shadow-xl shadow-zinc-950/5 dark:shadow-2xl dark:shadow-black/60",
    badge:
      "bg-amber-500/15 dark:bg-amber-500/20 border-amber-500/30 text-amber-700 dark:text-amber-400",
    divider: "border-zinc-200 dark:border-zinc-800",
    label: "text-zinc-600 dark:text-zinc-300",
    closeBtn:
      "text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
  },
  inverted: {
    container:
      "bg-zinc-950/95 text-white border-zinc-800 shadow-2xl shadow-black/60",
    badge:
      "bg-amber-500/20 border-amber-500/30 text-amber-400",
    divider: "border-zinc-800",
    label: "text-zinc-300",
    closeBtn:
      "text-zinc-400 hover:text-white hover:bg-zinc-800/80",
  },
  glass: {
    container:
      "bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl text-zinc-900 dark:text-zinc-100 border-zinc-300/60 dark:border-zinc-700/60 shadow-2xl shadow-zinc-950/10 dark:shadow-black/50",
    badge:
      "bg-amber-500/20 border-amber-500/40 text-amber-700 dark:text-amber-300",
    divider: "border-zinc-300/60 dark:border-zinc-700/60",
    label: "text-zinc-700 dark:text-zinc-200",
    closeBtn:
      "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50",
  },
};

/**
 * BatchActionBar Component
 * 
 * Floating bottom action dock for bulk row operations (delete, export, status update).
 * Fully configurable for light and dark themes with smooth entrance animations.
 */
export function BatchActionBar({
  selectedCount,
  itemLabel = "item",
  onClear,
  children,
  variant = "adaptive",
  className,
}: BatchActionBarProps) {
  if (selectedCount <= 0) return null;

  const styles = variantStyles[variant];

  return (
    <aside
      role="toolbar"
      aria-label="Bulk actions toolbar"
      className={cn(
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
        "flex items-center gap-3 sm:gap-4 px-4 py-2.5 sm:px-5 sm:py-3",
        "rounded-2xl backdrop-blur-md border transition-all duration-200",
        "animate-in fade-in slide-in-from-bottom-5",
        "max-w-[calc(100vw-2rem)]",
        styles.container,
        className,
      )}
    >
      {/* Selected Items Counter Badge */}
      <div
        className={cn(
          "flex items-center gap-2 pr-3 border-r shrink-0",
          styles.divider,
        )}
      >
        <span
          className={cn(
            "inline-flex items-center justify-center min-w-[22px] px-1.5 py-0.5 rounded-full border font-mono text-xs font-bold transition-colors",
            styles.badge,
          )}
        >
          {selectedCount}
        </span>
        <span
          className={cn(
            "text-xs font-medium hidden sm:inline transition-colors",
            styles.label,
          )}
        >
          {selectedCount === 1 ? itemLabel : `${itemLabel}s`} selected
        </span>
      </div>

      {/* Action Buttons Slot */}
      <div className="flex items-center gap-2 shrink-0">{children}</div>

      {/* Clear Selection Dismiss Button */}
      <div
        className={cn(
          "pl-2 border-l shrink-0",
          styles.divider,
        )}
      >
        <button
          type="button"
          onClick={onClear}
          className={cn(
            "p-1 rounded-lg transition-colors",
            styles.closeBtn,
          )}
          title="Deselect all items"
          aria-label="Deselect all items"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
