"use client";

import React, { useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  StickyNote,
  Lightbulb,
  AlertTriangle,
  Info,
  Check,
  X,
  Trash2,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CalloutType } from "./callout-extension";

interface NoteModalProps {
  editor: Editor | null;
  onClose: () => void;
}

interface NoteTypeOption {
  type: CalloutType;
  label: string;
  defaultTitle: string;
  defaultContent: string;
  icon: React.ComponentType<{ className?: string }>;
  iconEmoji: string;
  badgeClass: string;
  borderClass: string;
  bgClass: string;
  textClass: string;
  ringClass: string;
}

const NOTE_TYPES: NoteTypeOption[] = [
  {
    type: "note",
    label: "Advisory / Note",
    defaultTitle: "Traveler Advisory",
    defaultContent: "Acclimatization day required at 3,440m before ascending to higher altitudes.",
    icon: StickyNote,
    iconEmoji: "📌",
    badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
    borderClass: "border-l-amber-500 border-amber-500/40",
    bgClass: "bg-amber-500/10 dark:bg-amber-500/15",
    textClass: "text-amber-800 dark:text-amber-300",
    ringClass: "ring-amber-500",
  },
  {
    type: "tip",
    label: "Expedition Tip",
    defaultTitle: "Packing Recommendation",
    defaultContent: "Bring high-grade UV400 glacier sunglasses and thermal hydration flasks.",
    icon: Lightbulb,
    iconEmoji: "💡",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    borderClass: "border-l-emerald-500 border-emerald-500/40",
    bgClass: "bg-emerald-500/10 dark:bg-emerald-500/15",
    textClass: "text-emerald-800 dark:text-emerald-300",
    ringClass: "ring-emerald-500",
  },
  {
    type: "warning",
    label: "Warning / Alert",
    defaultTitle: "Altitude Safety Warning",
    defaultContent: "Descend immediately if experiencing persistent headache or pulmonary discomfort.",
    icon: AlertTriangle,
    iconEmoji: "⚠️",
    badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30",
    borderClass: "border-l-rose-500 border-rose-500/40",
    bgClass: "bg-rose-500/10 dark:bg-rose-500/15",
    textClass: "text-rose-800 dark:text-rose-300",
    ringClass: "ring-rose-500",
  },
  {
    type: "info",
    label: "Logistics / Info",
    defaultTitle: "Permit & Entry Info",
    defaultContent: "TIMS permit and Sagarmatha National Park entry pass included in this package.",
    icon: Info,
    iconEmoji: "ℹ️",
    badgeClass: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30",
    borderClass: "border-l-sky-500 border-sky-500/40",
    bgClass: "bg-sky-500/10 dark:bg-sky-500/15",
    textClass: "text-sky-800 dark:text-sky-300",
    ringClass: "ring-sky-500",
  },
];

export function NoteModal({ editor, onClose }: NoteModalProps) {
  const [selectedType, setSelectedType] = useState<CalloutType>("note");
  const [title, setTitle] = useState("Traveler Advisory");
  const [content, setContent] = useState(
    "Acclimatization day required at 3,440m before ascending to higher altitudes.",
  );

  if (!editor) return null;

  const isAlreadyCallout = editor.isActive("callout");
  const currentOption = NOTE_TYPES.find((n) => n.type === selectedType) ?? NOTE_TYPES[0];

  const handleSelectType = (opt: NoteTypeOption) => {
    setSelectedType(opt.type);
    setTitle(opt.defaultTitle);
    setContent(opt.defaultContent);
  };

  const handleInsert = () => {
    const titleText = title.trim();
    const bodyText = content.trim();
    const titleHtml = titleText
      ? `<p><strong>${currentOption.iconEmoji} ${titleText}</strong></p>`
      : "";
    const bodyHtml = `<p>${bodyText || "Add essential advisory details here..."}</p>`;

    editor
      .chain()
      .focus()
      .insertContent(
        `<aside class="callout-note" data-callout-type="${selectedType}">${titleHtml}${bodyHtml}</aside><p></p>`,
      )
      .run();

    onClose();
  };

  const handleRemoveCallout = () => {
    editor.chain().focus().unsetCallout().run();
    onClose();
  };

  return (
    <div className="p-4 bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-top-1 duration-150">
      <div className="max-w-2xl mx-auto space-y-3">
        {/* Header Ribbon */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <StickyNote className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider font-mono">
              Insert Callout Note
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isAlreadyCallout && (
              <button
                type="button"
                onClick={handleRemoveCallout}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                title="Convert current note block back to standard paragraph"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Note Box</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 1. Note Type Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {NOTE_TYPES.map((opt) => {
            const Icon = opt.icon;
            const isSelected = selectedType === opt.type;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => handleSelectType(opt)}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-xl border text-left text-xs transition-all cursor-pointer",
                  isSelected
                    ? cn("border-amber-500 ring-2 bg-white dark:bg-zinc-900 shadow-xs font-semibold", opt.ringClass)
                    : "border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 hover:bg-white dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400",
                )}
              >
                <span className={cn("p-1.5 rounded-lg border", opt.badgeClass)}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* 2. Inputs: Title & Content */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="sm:col-span-1">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
              Banner Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Traveler Advisory..."
              className="w-full text-xs px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
              Note Content
            </label>
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleInsert();
                }
              }}
              placeholder="Enter advisory details..."
              className="w-full text-xs px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* 3. Live Preview Card */}
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1">
            <Sparkles className="h-3 w-3" /> Live Editor Preview
          </span>
          <div
            className={cn(
              "rounded-xl border border-l-4 p-3.5 shadow-xs transition-all",
              currentOption.borderClass,
              currentOption.bgClass,
            )}
          >
            {title.trim() && (
              <p className={cn("text-xs font-bold mb-1 flex items-center gap-1.5", currentOption.textClass)}>
                <span>{currentOption.iconEmoji}</span>
                <span>{title}</span>
              </p>
            )}
            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {content || "Your note text will appear here..."}
            </p>
          </div>
        </div>

        {/* 4. Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleInsert}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Insert Callout Note</span>
          </button>
        </div>
      </div>
    </div>
  );
}
