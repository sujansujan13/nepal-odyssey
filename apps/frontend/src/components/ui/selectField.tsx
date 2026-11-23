import React, { forwardRef } from "react";
import { ChevronDown, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AccentColor } from "./textfield";

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Dynamic label text */
  label?: string;
  /** Whether to show a red asterisk indicating a required field */
  required?: boolean;
  /** Error message to display with error styling */
  error?: string;
  /** Supporting helper text displayed below the field when no error exists */
  helperText?: string;
  /** Lucide icon or custom element rendered on the left */
  leftIcon?: React.ReactNode;
  /** Structured options list or use standard children */
  options?: SelectOption[];
  /** Default placeholder displayed when unselected */
  placeholder?: string;
  /** Accent color for focus ring */
  accentColor?: AccentColor;
  /** Container wrapper class */
  containerClassName?: string;
}

const ACCENT_STYLES: Record<AccentColor, string> = {
  amber: "focus:border-amber-500 focus:ring-amber-500/25 dark:focus:border-amber-400 dark:focus:ring-amber-400/20",
  emerald: "focus:border-emerald-500 focus:ring-emerald-500/25 dark:focus:border-emerald-400 dark:focus:ring-emerald-400/20",
  purple: "focus:border-purple-500 focus:ring-purple-500/25 dark:focus:border-purple-400 dark:focus:ring-purple-400/20",
  zinc: "focus:border-zinc-500 focus:ring-zinc-500/25 dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20",
};

/**
 * SelectField Component
 * 
 * Production-grade custom-styled select dropdown:
 * - Dynamic label with optional required marker.
 * - Custom chevron indicator with smooth appearance.
 * - Left icon support.
 * - Accepts structured options or native child options.
 * - 100% compatible with React Hook Form via forwardRef.
 */
export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  (
    {
      className,
      containerClassName,
      label,
      required,
      error,
      helperText,
      leftIcon,
      options,
      placeholder,
      accentColor = "amber",
      id,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const inputId = id || props.name || undefined;

    return (
      <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
        {/* Dynamic Label */}
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 select-none"
          >
            {label}
            {required && <span className="text-rose-500 ml-1 font-sans">*</span>}
          </label>
        )}

        {/* Select Wrapper */}
        <div className="relative flex items-center">
          {/* Left Icon */}
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-zinc-400 dark:text-zinc-500 z-10">
              {leftIcon}
            </div>
          )}

          {/* Native Select with custom styling */}
          <select
            id={inputId}
            ref={ref}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={cn(
              "w-full h-9.5 sm:h-10 rounded-xl bg-white dark:bg-zinc-900 border text-xs sm:text-sm text-zinc-900 dark:text-zinc-100",
              "transition-all duration-200 outline-none appearance-none cursor-pointer pr-10 shadow-2xs",
              "focus:ring-2 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-offset-zinc-950",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-zinc-100 dark:disabled:bg-zinc-800/40",
              leftIcon ? "pl-10" : "px-3.5",
              error
                ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/25 text-rose-700 dark:text-rose-300"
                : cn(
                    "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/80",
                    ACCENT_STYLES[accentColor],
                  ),
              className,
            )}
            {...props}
          >
            {placeholder && (
              <option value="" disabled className="text-zinc-400 dark:text-zinc-500">
                {placeholder}
              </option>
            )}

            {options
              ? options.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 py-1"
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>

          {/* Custom Chevron Down Icon */}
          <div className="absolute right-3.5 flex items-center pointer-events-none text-zinc-400 dark:text-zinc-500">
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-1 duration-150 font-medium"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}

        {/* Helper Text */}
        {helperText && !error && (
          <p
            id={`${inputId}-helper`}
            className="text-xs text-zinc-500 dark:text-zinc-400 leading-normal"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

SelectField.displayName = "SelectField";
