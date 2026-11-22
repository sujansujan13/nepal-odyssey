"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ListInputProps {
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  maxItems?: number;
  disabled?: boolean;
  className?: string;
}

export function ListInput({
  label,
  description,
  error,
  required,
  value = [],
  onChange,
  placeholder = "Add an item and press Enter...",
  maxItems,
  disabled,
  className,
}: ListInputProps) {
  const [inputValue, setInputValue] = useState("");

  const handleAdd = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (maxItems && value.length >= maxItems) return;
    if (value.includes(trimmed)) {
      setInputValue("");
      return;
    }

    const updated = [...value, trimmed];
    onChange?.(updated);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (index: number) => {
    if (disabled) return;
    const updated = value.filter((_, i) => i !== index);
    onChange?.(updated);
  };

  const canAdd = !disabled && (!maxItems || value.length < maxItems);

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-mono uppercase text-zinc-500 font-semibold flex items-center gap-1">
            <span>{label}</span>
            {required && <span className="text-rose-500">*</span>}
          </label>
          {maxItems && (
            <span className="text-[10px] font-mono text-zinc-400">
              {value.length}/{maxItems}
            </span>
          )}
        </div>
      )}

      {description && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
      )}

      {/* Input row */}
      {canAdd && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="flex-1 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 disabled:opacity-50 transition-all"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!inputValue.trim() || disabled}
            aria-label="Add item"
            className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-mono text-xs font-bold transition-colors disabled:opacity-40 flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      )}

      {/* Pill items display */}
      {value.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {value.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 text-xs font-medium text-zinc-800 dark:text-zinc-200 group"
            >
              <span>{item}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  aria-label={`Remove ${item}`}
                  className="p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {error && <p className="text-xs text-rose-500 font-mono">{error}</p>}
    </div>
  );
}
