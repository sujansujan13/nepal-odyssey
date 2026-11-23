"use client";

import React, { forwardRef, useState } from "react";
import { Eye, EyeOff, AlertCircle, XCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type AccentColor = "amber" | "emerald" | "purple" | "zinc";

export interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  /** Dynamic label text */
  label?: string;

  noticeText?: string;
  /** Whether to show a red asterisk indicating a required field */
  required?: boolean;
  /** Error message to display with error styling */
  error?: string;
  /** Supporting helper text displayed below the field when no error exists */
  helperText?: string;
  /** Lucide icon or custom element rendered on the left inside the input */
  leftIcon?: React.ReactNode;
  /** Lucide icon or custom element rendered on the right inside the input */
  rightIcon?: React.ReactNode;
  /** Static text prefix (e.g. "$", "https://") */
  prefix?: string;
  /** Static text suffix (e.g. "USD", "m", "km") */
  suffix?: string;
  /** Display a clear button when input has value */
  clearable?: boolean;
  /** Callback fired when clear button is clicked */
  onClear?: () => void;
  /** Theme accent color for focus ring and highlights */
  accentColor?: AccentColor;
  /** Wrapper container class */
  containerClassName?: string;
}

const ACCENT_STYLES: Record<AccentColor, string> = {
  amber: "focus:border-amber-500 focus:ring-amber-500/25",
  emerald: "focus:border-emerald-500 focus:ring-emerald-500/25",
  purple: "focus:border-purple-500 focus:ring-purple-500/25",
  zinc: "focus:border-zinc-500 focus:ring-zinc-500/25",
};

/**
 * TextField Component
 * 
 * Production-grade text input adhering to SRP, DRY, and SoC:
 * - Dynamic label with optional required marker.
 * - Left/right adornments (icons, prefixes, suffixes).
 * - Built-in password reveal toggle.
 * - Built-in clear button option.
 * - Accessible error and helper messaging.
 * - 100% compatible with React Hook Form via forwardRef.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      className,
      containerClassName,
      type = "text",
      label,
      required,
      error,
      helperText,
      noticeText,
      leftIcon,
      rightIcon,
      prefix,
      suffix,
      clearable = false,
      onClear,
      accentColor = "amber",
      id,
      value,
      disabled,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isNoticeOpen, setIsNoticeOpen] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;
    const inputId = id || props.name || undefined;

    const hasValue = value !== undefined && value !== null && value !== "";
    const showClearButton = clearable && hasValue && !disabled && Boolean(onClear);

    return (
      <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
        {/* Dynamic Label & Notice Popover */}
        {(label || noticeText) && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {label && (
                <label
                  htmlFor={inputId}
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 select-none"
                >
                  {label}
                  {required && <span className="text-rose-500 ml-1 font-sans">*</span>}
                </label>
              )}

              {noticeText && (
                <div
                  className="relative inline-flex items-center"
                  onMouseEnter={() => setIsNoticeOpen(true)}
                  onMouseLeave={() => setIsNoticeOpen(false)}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setIsNoticeOpen((prev) => !prev)}
                    className="p-0.5 rounded-full text-zinc-400 hover:text-amber-500 dark:hover:text-amber-400 transition-colors focus:outline-none"
                    aria-label="Notice information"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>

                  {/* Interactive Notice Tooltip / Popover */}
                  {isNoticeOpen && (
                    <div
                      role="tooltip"
                      className={cn(
                        "absolute left-0 bottom-full mb-1.5 z-50 w-64 p-2.5 rounded-xl text-xs leading-relaxed",
                        "bg-zinc-900/95 dark:bg-zinc-800/95 text-zinc-100 shadow-xl backdrop-blur-xs",
                        "border border-zinc-700/60 dark:border-zinc-700 pointer-events-auto select-text",
                        "animate-in fade-in zoom-in-95 duration-150",
                      )}
                    >
                      <div className="flex items-start gap-1.5">
                        <Info className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <div className="flex-1 text-[11px] font-normal text-zinc-200">
                          {noticeText}
                        </div>
                      </div>
                      {/* Arrow */}
                      <div className="absolute left-2.5 top-full -mt-px w-2 h-2 bg-zinc-900/95 dark:bg-zinc-800/95 rotate-45 border-r border-b border-zinc-700/60 dark:border-zinc-700" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Input Wrapper */}
        <div className="relative flex items-center">
          {/* Left Icon */}
          {leftIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-zinc-400 dark:text-zinc-500">
              {leftIcon}
            </div>
          )}

          {/* Text Prefix */}
          {prefix && (
            <span
              className={cn(
                "inline-flex items-center text-xs font-mono text-zinc-500 dark:text-zinc-400 select-none pl-3.5 pr-1",
                leftIcon && "pl-9",
              )}
            >
              {prefix}
            </span>
          )}

          {/* Main Native Input */}
          <input
            id={inputId}
            ref={ref}
            type={inputType}
            value={value}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={cn(
              "w-full h-9.5 sm:h-10 rounded-xl bg-white dark:bg-zinc-900 border text-xs sm:text-sm text-zinc-900 dark:text-zinc-100",
              "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
              "transition-all duration-200 outline-none",
              "focus:ring-2 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-offset-zinc-950",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-zinc-100 dark:disabled:bg-zinc-800/40",
              // Left Padding
              leftIcon ? (prefix ? "pl-16" : "pl-10") : prefix ? "pl-2" : "px-3.5",
              // Right Padding
              isPassword || showClearButton || rightIcon || suffix ? "pr-11" : "pr-3.5",
              // Border & Focus States
              error
                ? "border-rose-500/80 focus:border-rose-500 focus:ring-rose-500/25 text-rose-700 dark:text-rose-300"
                : cn(
                  "border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700",
                  ACCENT_STYLES[accentColor],
                ),
              className,
            )}
            {...props}
          />

          {/* Text Suffix */}
          {suffix && !isPassword && (
            <span className="absolute right-3.5 text-xs font-mono text-zinc-500 dark:text-zinc-400 select-none pointer-events-none">
              {suffix}
            </span>
          )}

          {/* Right Icon */}
          {rightIcon && !isPassword && !showClearButton && !suffix && (
            <div className="absolute right-3.5 flex items-center pointer-events-none text-zinc-400 dark:text-zinc-500">
              {rightIcon}
            </div>
          )}

          {/* Clear Button */}
          {showClearButton && !isPassword && (
            <button
              type="button"
              onClick={onClear}
              className="absolute right-3.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors p-0.5"
              title="Clear input"
            >
              <XCircle className="h-4 w-4" />
            </button>
          )}

          {/* Password Show / Hide Toggle */}
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 focus:outline-none transition-colors p-0.5"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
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

TextField.displayName = "TextField";
