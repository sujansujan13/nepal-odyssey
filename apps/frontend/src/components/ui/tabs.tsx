"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined);

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

/**
 * Tabs Component
 * 
 * Accessible, industry-standard tab container providing state context.
 */
export function Tabs({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  className,
  children,
  ...props
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const activeValue = isControlled ? controlledValue : uncontrolledValue;

  const handleValueChange = React.useCallback(
    (newValue: string) => {
      if (!isControlled) {
        setUncontrolledValue(newValue);
      }
      onValueChange?.(newValue);
    },
    [isControlled, onValueChange],
  );

  return (
    <TabsContext.Provider value={{ value: activeValue, onValueChange: handleValueChange }}>
      <div className={cn("w-full space-y-4", className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * TabsList Component
 * 
 * Scrollable container holding tab triggers with pill/dock styling.
 */
export function TabsList({ className, children, ...props }: TabsListProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1.5 p-1.5 rounded-2xl",
        "bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800",
        "overflow-x-auto no-scrollbar max-w-full ",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  hasError?: boolean;
}

/**
 * TabsTrigger Component
 * 
 * Individual tab button with active pill state, optional icon, and error dot indicator.
 */
export function TabsTrigger({
  value,
  icon,
  badge,
  hasError,
  className,
  children,
  onClick,
  ...props
}: TabsTriggerProps) {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error("TabsTrigger must be used within a Tabs component");
  }

  const isSelected = context.value === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isSelected}
      onClick={(e) => {
        context.onValueChange(value);
        onClick?.(e);
      }}
      className={cn(
        "relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer select-none",
        isSelected
          ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs font-bold"
          : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-white/50 dark:hover:bg-zinc-800/50",
        hasError && "text-rose-600 dark:text-rose-400 font-bold",
        className,
      )}
      {...props}
    >
      {icon && (
        <span
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            isSelected ? "text-amber-500" : "text-zinc-400 dark:text-zinc-500",
            hasError && "text-rose-500",
          )}
        >
          {icon}
        </span>
      )}

      <span>{children}</span>

      {hasError && (
        <span
          title="Section has validation errors"
          className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse"
        />
      )}

      {badge !== undefined && (
        <span
          className={cn(
            "ml-1 px-1.5 py-0.2 rounded-full font-mono text-[10px] font-bold",
            isSelected
              ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
              : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500",
          )}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  forceMount?: boolean;
}

/**
 * TabsContent Component
 * 
 * Content panel displaying when the active tab matches `value`.
 */
export function TabsContent({
  value,
  forceMount = false,
  className,
  children,
  ...props
}: TabsContentProps) {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error("TabsContent must be used within a Tabs component");
  }

  const isSelected = context.value === value;

  if (!isSelected && !forceMount) {
    return null;
  }

  return (
    <div
      role="tabpanel"
      hidden={!isSelected}
      className={cn(
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 animate-in fade-in duration-200",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
