import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import type { AccentColor } from "./textfield";

export interface ToggleSwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Label for the toggle option */
  label?: React.ReactNode;
  /** Subtitle or descriptive context for the toggle option */
  description?: React.ReactNode;
  /** Size variant */
  size?: "sm" | "md" | "lg";
  /** Accent color when active */
  accentColor?: AccentColor;
  /** Alignment of label relative to the switch toggle */
  align?: "left" | "right" | "between";
  /** Container class */
  containerClassName?: string;
  /** Error message */
  error?: string;
}

const SWITCH_TRACK_SIZES = {
  sm: "w-8 h-4.5 px-0.5",
  md: "w-11 h-6 px-0.5",
  lg: "w-14 h-7.5 px-1",
};

const SWITCH_THUMB_SIZES = {
  sm: "h-3.5 w-3.5",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

const SWITCH_THUMB_TRANSLATE = {
  sm: "translate-x-3.5",
  md: "translate-x-5",
  lg: "translate-x-6.5",
};

const ACCENT_BACKGROUNDS: Record<AccentColor, string> = {
  amber: "peer-checked:bg-amber-500 peer-focus-visible:ring-amber-500/30",
  emerald: "peer-checked:bg-emerald-500 peer-focus-visible:ring-emerald-500/30",
  purple: "peer-checked:bg-purple-600 peer-focus-visible:ring-purple-600/30",
  zinc: "peer-checked:bg-zinc-700 dark:peer-checked:bg-zinc-200 peer-focus-visible:ring-zinc-500/30",
};

/**
 * ToggleSwitch Component
 * 
 * Modern, accessible boolean toggle switch:
 * - Fluid translation animation on toggle thumb.
 * - Dynamic primary label & secondary description.
 * - Multiple layout orientations ("between", "left", "right").
 * - Fully accessible with role="switch" and keyboard navigation.
 * - 100% compatible with React Hook Form via forwardRef over native checkbox.
 */
export const ToggleSwitch = forwardRef<HTMLInputElement, ToggleSwitchProps>(
  (
    {
      className,
      containerClassName,
      label,
      description,
      size = "md",
      accentColor = "amber",
      align = "between",
      checked,
      defaultChecked,
      disabled,
      error,
      id,
      ...props
    },
    ref,
  ) => {
    const inputId = id || props.name || undefined;

    const switchControl = (
      <label
        htmlFor={inputId}
        className={cn(
          "relative inline-flex items-center shrink-0 cursor-pointer select-none",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {/* Hidden native input for React Hook Form integration */}
        <input
          id={inputId}
          ref={ref}
          type="checkbox"
          role="switch"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />

        {/* Track Pill */}
        <div
          className={cn(
            "rounded-full bg-zinc-200 dark:bg-zinc-800 transition-colors duration-200 ease-in-out flex items-center",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white dark:peer-focus-visible:ring-offset-zinc-950",
            SWITCH_TRACK_SIZES[size],
            ACCENT_BACKGROUNDS[accentColor],
            className,
          )}
        >
          {/* Thumb Circle */}
          <div
            className={cn(
              "rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out pointer-events-none transform",
              SWITCH_THUMB_SIZES[size],
              (checked ?? defaultChecked) ? SWITCH_THUMB_TRANSLATE[size] : "translate-x-0",
            )}
          />
        </div>
      </label>
    );

    if (!label && !description) {
      return (
        <div className={cn("inline-flex flex-col", containerClassName)}>
          {switchControl}
          {error && <p className="text-xs text-rose-500 font-medium mt-1">{error}</p>}
        </div>
      );
    }

    return (
      <div
        className={cn(
          "flex items-start gap-4",
          align === "between" && "justify-between",
          align === "right" && "flex-row-reverse justify-end",
          containerClassName,
        )}
      >
        <div className="flex-1 min-w-0 select-none">
          {label && (
            <label
              htmlFor={inputId}
              className={cn(
                "block text-sm font-medium text-zinc-900 dark:text-zinc-100 cursor-pointer",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
              {description}
            </p>
          )}
          {error && <p className="text-xs text-rose-500 font-medium mt-1">{error}</p>}
        </div>

        {switchControl}
      </div>
    );
  },
);

ToggleSwitch.displayName = "ToggleSwitch";
