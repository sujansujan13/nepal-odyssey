import React from "react";
import { cn } from "@/lib/utils";

export type ModalType = "link" | "image" | "video" | "table" | "note" | null;
export type EditorMode = "write" | "preview";

export interface RichTextEditorProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  noticeText?: string;
  required?: boolean;
  error?: string;
  minHeight?: string;
  maxHeight?: string;
  className?: string;
  disabled?: boolean;
}

export interface ToolbarButtonProps {
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function ToolbarButton({
  onClick,
  active,
  disabled,
  title,
  children,
  className,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => {
        // Prevent button from stealing focus from the ProseMirror editor surface
        e.preventDefault();
      }}
      onClick={onClick}
      className={cn(
        "p-2 rounded-lg transition-colors flex items-center justify-center text-zinc-600 dark:text-zinc-400 disabled:opacity-30 disabled:pointer-events-none cursor-pointer",
        active
          ? "bg-amber-500 text-zinc-950 font-bold shadow-xs hover:bg-amber-500"
          : "hover:bg-zinc-200/70 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ToolbarDivider() {
  return (
    <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 shrink-0 select-none" />
  );
}
