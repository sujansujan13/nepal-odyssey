import React, { forwardRef } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AccentColor } from "./textfield";

export interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Dynamic label text */
  label?: string;
  /** Whether to show a red asterisk indicating a required field */
  required?: boolean;
  /** Error message to display with error styling */
  error?: string;
  /** Supporting helper text displayed below the field when no error exists */
  helperText?: string;
  /** Whether to display a live character/word counter */
  showCount?: boolean;
  /** Accent color for focus ring */
  accentColor?: AccentColor;
  /** Container wrapper class */
  containerClassName?: string;
}

const ACCENT_STYLES: Record<AccentColor, string> = {
  amber: "focus:border-amber-500 focus:ring-amber-500/25",
  emerald: "focus:border-emerald-500 focus:ring-emerald-500/25",
  purple: "focus:border-purple-500 focus:ring-purple-500/25",
  zinc: "focus:border-zinc-500 focus:ring-zinc-500/25",
};

/**
 * TextArea Component
 * 
 * Production-grade multi-line text input:
 * - Dynamic label with optional required marker.
 * - Live character counter (with maxLength indication).
 * - Theme-aware borders, background, and focus rings.
 * - Accessible error and helper messaging.
 * - 100% compatible with React Hook Form via forwardRef.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      className,
      containerClassName,
      label,
      required,
      error,
      helperText,
      showCount = false,
      maxLength,
      accentColor = "amber",
      id,
      value,
      defaultValue,
      rows = 4,
      disabled,
      ...props
    },
    ref,
  ) => {
    const inputId = id || props.name || undefined;

    // Determine current character count
    const currentLength = typeof value === "string"
      ? value.length
      : typeof defaultValue === "string"
        ? defaultValue.length
        : 0;

    return (
      <div className={cn("w-full space-y-1.5 text-left", containerClassName)}>
        {/* Dynamic Label & Counter Header */}
        {(label || showCount) && (
          <div className="flex items-center justify-between">
            {label ? (
              <label
                htmlFor={inputId}
                className="block text-xs font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 font-semibold select-none"
              >
                {label}
                {required && <span className="text-rose-500 ml-1 font-sans">*</span>}
              </label>
            ) : <span />}

            {showCount && (
              <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 select-none">
                {currentLength}
                {maxLength ? ` / ${maxLength}` : " chars"}
              </span>
            )}
          </div>
        )}

        {/* Textarea Element */}
        <div className="relative">
          <textarea
            id={inputId}
            ref={ref}
            rows={rows}
            value={value}
            defaultValue={defaultValue}
            maxLength={maxLength}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={cn(
              "w-full p-3.5 rounded-xl bg-white dark:bg-zinc-900 border text-sm text-zinc-900 dark:text-zinc-100",
              "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
              "transition-all duration-200 outline-none resize-y leading-relaxed",
              "focus:ring-2 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-offset-zinc-950",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-zinc-100 dark:disabled:bg-zinc-800/40",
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

TextArea.displayName = "TextArea";
