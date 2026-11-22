import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, Minus, AlertCircle } from "lucide-react";
import type { AccentColor } from "./textfield";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Optional primary label */
  label?: React.ReactNode;
  /** Optional secondary descriptive text */
  description?: React.ReactNode;
  /** Error message */
  error?: string;
  /** Intermediate / indeterminate state */
  indeterminate?: boolean;
  /** Theme accent color */
  accentColor?: AccentColor;
  /** Container wrapper class */
  containerClassName?: string;
}

const ACCENT_CHECKED_STYLES: Record<AccentColor, string> = {
  amber: "checked:bg-amber-500 checked:border-amber-500 dark:checked:bg-amber-500 dark:checked:border-amber-500 focus-visible:ring-amber-500/30",
  emerald: "checked:bg-emerald-500 checked:border-emerald-500 dark:checked:bg-emerald-500 dark:checked:border-emerald-500 focus-visible:ring-emerald-500/30",
  purple: "checked:bg-purple-600 checked:border-purple-600 dark:checked:bg-purple-600 dark:checked:border-purple-600 focus-visible:ring-purple-600/30",
  zinc: "checked:bg-zinc-800 checked:border-zinc-800 dark:checked:bg-zinc-200 dark:checked:border-zinc-200 focus-visible:ring-zinc-500/30",
};

const ACCENT_INDETERMINATE_STYLES: Record<AccentColor, string> = {
  amber: "bg-amber-500 border-amber-500 dark:bg-amber-500 dark:border-amber-500",
  emerald: "bg-emerald-500 border-emerald-500 dark:bg-emerald-500 dark:border-emerald-500",
  purple: "bg-purple-600 border-purple-600 dark:bg-purple-600 dark:border-purple-600",
  zinc: "bg-zinc-800 border-zinc-800 dark:bg-zinc-200 dark:border-zinc-200",
};

/**
 * Checkbox Component
 * 
 * Modern, accessible checkbox:
 * - Animated check & indeterminate minus indicators.
 * - Dynamic label and supporting description.
 * - Theme-aware accent colors.
 * - Accessible error and helper messaging.
 * - 100% compatible with React Hook Form via forwardRef.
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      containerClassName,
      label,
      description,
      error,
      indeterminate,
      checked,
      accentColor = "amber",
      disabled,
      id,
      ...props
    },
    ref,
  ) => {
    const innerRef = React.useRef<HTMLInputElement>(null);
    const inputId = id || props.name || undefined;

    React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

    React.useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = Boolean(indeterminate);
      }
    }, [indeterminate]);

    const checkboxControl = (
      <div className="relative inline-flex items-center justify-center shrink-0">
        <input
          id={inputId}
          type="checkbox"
          ref={innerRef}
          checked={checked}
          disabled={disabled}
          className={cn(
            "peer h-4.5 w-4.5 shrink-0 appearance-none rounded-md border bg-white dark:bg-zinc-900 transition-all",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950",
            "disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-xs",
            error
              ? "border-rose-500 focus-visible:ring-rose-500/30"
              : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600",
            ACCENT_CHECKED_STYLES[accentColor],
            indeterminate && ACCENT_INDETERMINATE_STYLES[accentColor],
            className,
          )}
          {...props}
        />
        {indeterminate ? (
          <Minus className="pointer-events-none absolute h-3.5 w-3.5 text-zinc-950 dark:text-zinc-950 stroke-[3]" />
        ) : (
          <Check className="pointer-events-none absolute h-3.5 w-3.5 text-zinc-950 dark:text-zinc-950 stroke-[3] opacity-0 peer-checked:opacity-100 transition-opacity" />
        )}
      </div>
    );

    if (!label && !description) {
      return (
        <div className={cn("inline-flex flex-col", containerClassName)}>
          {checkboxControl}
          {error && <p className="text-xs text-rose-500 font-medium mt-1">{error}</p>}
        </div>
      );
    }

    return (
      <div className={cn("flex items-start gap-3 select-none text-left", containerClassName)}>
        <div className="pt-0.5">{checkboxControl}</div>

        <div className="flex-1 min-w-0">
          {label && (
            <label
              htmlFor={inputId}
              className={cn(
                "block text-sm font-medium text-zinc-900 dark:text-zinc-100 cursor-pointer leading-tight",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              {label}
            </label>
          )}

          {description && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              {description}
            </p>
          )}

          {error && (
            <p role="alert" className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium mt-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";
