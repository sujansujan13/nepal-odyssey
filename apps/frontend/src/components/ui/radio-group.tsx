import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import type { AccentColor } from "./textfield";

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: RadioOption[];
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  layout?: "grid" | "vertical" | "horizontal";
  columns?: 2 | 3 | 4;
  accentColor?: AccentColor;
  className?: string;
  disabled?: boolean;
}

const ACCENT_BORDER_SELECTED: Record<AccentColor, string> = {
  amber: "border-amber-500 bg-amber-500/5 ring-1 ring-amber-500/30",
  emerald: "border-emerald-500 bg-emerald-500/5 ring-1 ring-emerald-500/30",
  purple: "border-purple-600 bg-purple-600/5 ring-1 ring-purple-600/30",
  zinc: "border-zinc-500 bg-zinc-500/5 ring-1 ring-zinc-500/30",
};

const ACCENT_RADIO_CHECKED: Record<AccentColor, string> = {
  amber: "border-amber-500 bg-amber-500",
  emerald: "border-emerald-500 bg-emerald-500",
  purple: "border-purple-600 bg-purple-600",
  zinc: "border-zinc-800 dark:border-zinc-200 bg-zinc-800 dark:bg-zinc-200",
};

/**
 * RadioGroup Component
 * 
 * Modern interactive selectable card / option group:
 * - Supports card layout or compact horizontal/vertical list.
 * - Icon and description slots for each option.
 * - Accessible keyboard navigation and ARIA attributes.
 * - 100% compatible with React Hook Form.
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      name,
      value,
      defaultValue,
      onChange,
      options,
      label,
      required,
      error,
      helperText,
      layout = "grid",
      columns = 3,
      accentColor = "amber",
      className,
      disabled = false,
    },
    ref,
  ) => {
    const [selectedValue, setSelectedValue] = React.useState<string>(
      value !== undefined ? value : defaultValue || "",
    );

    React.useEffect(() => {
      if (value !== undefined) {
        setSelectedValue(value);
      }
    }, [value]);

    const handleSelect = (val: string) => {
      if (disabled) return;
      setSelectedValue(val);
      onChange?.(val);
    };

    const gridColsClass =
      columns === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : columns === 4
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          : "grid-cols-1 sm:grid-cols-3";

    return (
      <div ref={ref} className={cn("w-full space-y-2 text-left", className)}>
        {/* Dynamic Label */}
        {label && (
          <label className="block text-xs font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-300 font-semibold select-none">
            {label}
            {required && <span className="text-rose-500 ml-1 font-sans">*</span>}
          </label>
        )}

        {/* Option Cards */}
        <div
          role="radiogroup"
          className={cn(
            layout === "grid" && cn("grid gap-3", gridColsClass),
            layout === "vertical" && "flex flex-col gap-2.5",
            layout === "horizontal" && "flex flex-wrap gap-2.5",
          )}
        >
          {options.map((opt) => {
            const isSelected = selectedValue === opt.value;
            const isOptionDisabled = disabled || opt.disabled;

            return (
              <div
                key={opt.value}
                role="radio"
                aria-checked={isSelected}
                tabIndex={isOptionDisabled ? -1 : 0}
                onClick={() => !isOptionDisabled && handleSelect(opt.value)}
                onKeyDown={(e) => {
                  if (!isOptionDisabled && (e.key === " " || e.key === "Enter")) {
                    e.preventDefault();
                    handleSelect(opt.value);
                  }
                }}
                className={cn(
                  "relative flex items-start gap-3 p-3.5 rounded-xl border text-left cursor-pointer transition-all select-none",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-amber-500/30",
                  isSelected
                    ? ACCENT_BORDER_SELECTED[accentColor]
                    : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700",
                  isOptionDisabled && "cursor-not-allowed opacity-50 bg-zinc-50 dark:bg-zinc-800/40",
                )}
              >
                {/* Custom Radio Circle */}
                <div
                  className={cn(
                    "h-4 w-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-all",
                    isSelected
                      ? cn("border-transparent", ACCENT_RADIO_CHECKED[accentColor])
                      : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900",
                  )}
                >
                  {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-zinc-950 dark:bg-zinc-950" />}
                </div>

                {/* Option Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {opt.icon && (
                      <span className="text-zinc-500 dark:text-zinc-400 shrink-0">
                        {opt.icon}
                      </span>
                    )}
                    <span className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">
                      {opt.label}
                    </span>
                  </div>

                  {opt.description && (
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      {opt.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Error Message */}
        {error && (
          <p role="alert" className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">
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
  },
);

RadioGroup.displayName = "RadioGroup";
