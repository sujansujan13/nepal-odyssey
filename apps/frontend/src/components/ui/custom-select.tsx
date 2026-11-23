"use client";

import React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AccentColor } from "./textfield";

export interface CustomSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface CustomSelectProps {
  /** Selected value */
  value?: string;
  /** Callback fired on value change */
  onChange?: (value: string) => void;
  /** Options list */
  options?: CustomSelectOption[];
  /** Default placeholder displayed when unselected */
  placeholder?: string;
  /** Label text */
  label?: string;
  /** Whether to show a red asterisk indicating a required field */
  required?: boolean;
  /** Error message to display with error styling */
  error?: string;
  /** Supporting helper text displayed below the field when no error exists */
  helperText?: string;
  /** Lucide icon or custom element rendered on the left inside trigger */
  leftIcon?: React.ReactNode;
  /** Accent color for focus ring and selection */
  accentColor?: AccentColor;
  /** Disabled state */
  disabled?: boolean;
  /** Trigger class name */
  className?: string;
  /** Outer container class */
  containerClassName?: string;
  /** HTML name attribute for form submission */
  name?: string;
}

const ACCENT_TRIGGER_STYLES: Record<AccentColor, string> = {
  amber: "focus:border-amber-500 focus:ring-amber-500/25 dark:focus:border-amber-400 dark:focus:ring-amber-400/20 data-[state=open]:border-amber-500 dark:data-[state=open]:border-amber-400",
  emerald: "focus:border-emerald-500 focus:ring-emerald-500/25 dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20 data-[state=open]:border-emerald-500 dark:data-[state=open]:border-emerald-400",
  purple: "focus:border-purple-500 focus:ring-purple-500/25 dark:focus:border-purple-400 dark:focus:ring-purple-400/20 data-[state=open]:border-purple-500 dark:data-[state=open]:border-purple-400",
  zinc: "focus:border-zinc-500 focus:ring-zinc-500/25 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20 data-[state=open]:border-zinc-500 dark:data-[state=open]:border-zinc-400",
};

const ACCENT_ITEM_ACTIVE: Record<AccentColor, string> = {
  amber: "data-[highlighted]:bg-amber-500/10 dark:data-[highlighted]:bg-amber-500/15 data-[highlighted]:text-amber-700 dark:data-[highlighted]:text-amber-300",
  emerald: "data-[highlighted]:bg-emerald-500/10 dark:data-[highlighted]:bg-emerald-500/15 data-[highlighted]:text-emerald-700 dark:data-[highlighted]:text-emerald-300",
  purple: "data-[highlighted]:bg-purple-500/10 dark:data-[highlighted]:bg-purple-500/15 data-[highlighted]:text-purple-700 dark:data-[highlighted]:text-purple-300",
  zinc: "data-[highlighted]:bg-zinc-100 dark:data-[highlighted]:bg-zinc-800 data-[highlighted]:text-zinc-900 dark:data-[highlighted]:text-zinc-100",
};

/**
 * CustomSelect Component (Powered by Radix UI Select Primitive)
 *
 * Full control over the popup window / DOM portal:
 * - 100% theme-consistent styled popup menu (rounded-2xl, backdrop-blur, dark-mode styling).
 * - Animated dropdown entrance with smooth transitions.
 * - Active checkmark icons and hover highlight states.
 * - WAI-ARIA accessible keyboard navigation (Arrow Up/Down, Enter, Esc, Typeahead).
 * - Viewport collision detection (never overflows the screen or gets cropped).
 */
export function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select an option...",
  label,
  required,
  error,
  helperText,
  leftIcon,
  accentColor = "amber",
  disabled = false,
  className,
  containerClassName,
  name,
}: CustomSelectProps) {
  // Find selected label for clean preview
  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  return (
    <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
      {/* Label */}
      {label && (
        <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 select-none">
          {label}
          {required && <span className="text-rose-500 ml-1 font-sans">*</span>}
        </label>
      )}

      {/* Radix Root */}
      <SelectPrimitive.Root
        value={value ? String(value) : undefined}
        onValueChange={onChange}
        disabled={disabled}
        name={name}
      >
        <SelectPrimitive.Trigger
          aria-invalid={Boolean(error)}
          className={cn(
            "relative flex items-center justify-between w-full h-9.5 sm:h-10 px-3.5 rounded-xl",
            "bg-white dark:bg-zinc-900 border text-xs sm:text-sm text-zinc-900 dark:text-zinc-100",
            "transition-all duration-150 outline-none cursor-pointer shadow-2xs select-none",
            "focus:ring-2 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-offset-zinc-950",
            "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-zinc-100 dark:disabled:bg-zinc-800/40",
            error
              ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/25 text-rose-700 dark:text-rose-300"
              : cn(
                  "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/80",
                  ACCENT_TRIGGER_STYLES[accentColor],
                ),
            className,
          )}
        >
          <div className="flex items-center gap-2.5 truncate">
            {leftIcon && (
              <span className="text-zinc-400 dark:text-zinc-500 shrink-0">
                {leftIcon}
              </span>
            )}
            <SelectPrimitive.Value placeholder={placeholder}>
              {selectedOption ? selectedOption.label : placeholder}
            </SelectPrimitive.Value>
          </div>

          <SelectPrimitive.Icon asChild>
            <ChevronDown className="h-4 w-4 text-zinc-400 dark:text-zinc-500 shrink-0 transition-transform duration-200 data-[state=open]:rotate-180" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        {/* Custom Styled Popover Portal */}
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={5}
            className={cn(
              "z-50 min-w-(--radix-select-trigger-width) max-h-72 overflow-hidden rounded-2xl",
              "bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md",
              "border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl",
              "p-1.5 text-zinc-900 dark:text-zinc-100",
              "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-150",
            )}
          >
            <SelectPrimitive.ScrollUpButton className="flex items-center justify-center py-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-default">
              <ChevronUp className="h-3.5 w-3.5" />
            </SelectPrimitive.ScrollUpButton>

            <SelectPrimitive.Viewport className="p-1">
              {options.map((opt) => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={String(opt.value)}
                  disabled={opt.disabled}
                  className={cn(
                    "relative flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-medium outline-none cursor-pointer select-none transition-colors",
                    "data-[disabled]:pointer-events-none data-[disabled]:opacity-40",
                    ACCENT_ITEM_ACTIVE[accentColor],
                  )}
                >
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="shrink-0 text-amber-500 dark:text-amber-400 pl-2">
                    <Check className="h-3.5 w-3.5" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>

            <SelectPrimitive.ScrollDownButton className="flex items-center justify-center py-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-default">
              <ChevronDown className="h-3.5 w-3.5" />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

      {/* Error Message */}
      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-1 duration-150 font-medium"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {/* Helper Text */}
      {helperText && !error && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal">
          {helperText}
        </p>
      )}
    </div>
  );
}
