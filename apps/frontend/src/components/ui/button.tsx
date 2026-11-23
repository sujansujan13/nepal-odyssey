import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-xl";

    const variantStyles = {
      primary:
        "bg-amber-500 text-zinc-950 hover:bg-amber-400 font-bold shadow-xs shadow-amber-500/20 focus:ring-amber-500 active:scale-[0.98]",
      secondary:
        "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700/80 focus:ring-zinc-400 dark:focus:ring-zinc-600 active:scale-[0.98]",
      outline:
        "bg-transparent text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-700 focus:ring-zinc-400 dark:focus:ring-zinc-700 active:scale-[0.98]",
      ghost:
        "bg-transparent text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 focus:ring-zinc-300 dark:focus:ring-zinc-800",
      danger:
        "bg-rose-600 text-white hover:bg-rose-500 font-semibold shadow-xs shadow-rose-600/20 focus:ring-rose-500 active:scale-[0.98]",
      success:
        "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-bold shadow-xs shadow-emerald-500/20 focus:ring-emerald-500 active:scale-[0.98]",
    };

    const sizeStyles = {
      sm: "h-8.5 px-3 text-xs gap-1.5",
      md: "h-10 px-4 text-xs sm:text-sm gap-2",
      lg: "h-11 px-5 text-sm sm:text-base gap-2.5",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin text-current shrink-0" />}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
