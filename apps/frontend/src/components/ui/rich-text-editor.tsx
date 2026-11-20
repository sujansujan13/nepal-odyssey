"use client";

import React, { useState, useRef } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Eye,
  Edit3,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  minHeight?: string;
  className?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write detailed expedition overview or field story here...",
  label,
  error,
  minHeight = "280px",
  className,
}: RichTextEditorProps) {
  const [mode, setMode] = useState<"write" | "preview">("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertFormatting = (prefix: string, suffix = "", defaultText = "text") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || defaultText;

    const replacement = `${prefix}${selectedText}${suffix}`;
    const newValue = value.substring(0, start) + replacement + value.substring(end);
    onChange(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selectedText.length,
      );
    }, 0);
  };

  const handleLink = () => {
    const url = prompt("Enter link destination URL:", "https://");
    if (!url) return;
    insertFormatting("[", `](${url})`, "Link text");
  };

  const handleImage = () => {
    const url = prompt("Enter image source URL:", "https://images.unsplash.com/...");
    if (!url) return;
    insertFormatting("![", `](${url})`, "Image description");
  };

  // Convert basic markdown to clean HTML for preview
  const renderPreview = (content: string) => {
    if (!content.trim()) {
      return "<p class='text-zinc-400 italic'>Nothing written yet. Use the Write tab to compose.</p>";
    }

    return content
      .split("\n\n")
      .map((block) => {
        const trimmed = block.trim();
        if (trimmed.startsWith("### ")) {
          return `<h3 class="font-serif text-lg font-bold text-zinc-900 dark:text-white mt-4 mb-2">${trimmed.slice(4)}</h3>`;
        }
        if (trimmed.startsWith("## ")) {
          return `<h2 class="font-serif text-xl font-bold text-zinc-900 dark:text-white mt-6 mb-3">${trimmed.slice(3)}</h2>`;
        }
        if (trimmed.startsWith("> ")) {
          return `<blockquote class="border-l-4 border-amber-500 pl-4 py-1 italic text-zinc-600 dark:text-zinc-300 my-4">${trimmed.slice(2)}</blockquote>`;
        }
        if (trimmed.startsWith("- ")) {
          const items = trimmed
            .split("\n")
            .map((item) => `<li>${item.replace(/^- /, "")}</li>`)
            .join("");
          return `<ul class="list-disc list-inside space-y-1 my-3 text-zinc-700 dark:text-zinc-300">${items}</ul>`;
        }
        if (/^\d+\. /.test(trimmed)) {
          const items = trimmed
            .split("\n")
            .map((item) => `<li>${item.replace(/^\d+\. /, "")}</li>`)
            .join("");
          return `<ol class="list-decimal list-inside space-y-1 my-3 text-zinc-700 dark:text-zinc-300">${items}</ol>`;
        }

        // Bold and Italic replacements
        let formatted = trimmed
          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
          .replace(/\*(.*?)\*/g, "<em>$1</em>")
          .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-amber-500 underline" target="_blank">$1</a>');

        return `<p class="leading-relaxed text-zinc-700 dark:text-zinc-300 mb-3">${formatted}</p>`;
      })
      .join("");
  };

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const charCount = value.length;

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 font-semibold">
            {label}
          </label>
          <span className="text-[10px] font-mono text-zinc-400">
            {wordCount} words • {charCount} chars
          </span>
        </div>
      )}

      <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 shadow-xs focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-1 p-2 bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => insertFormatting("**", "**", "bold text")}
              title="Bold"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting("*", "*", "italic text")}
              title="Italic"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <Italic className="h-4 w-4" />
            </button>
            <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
            <button
              type="button"
              onClick={() => insertFormatting("## ", "", "Heading 2")}
              title="Heading 2"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <Heading2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting("### ", "", "Heading 3")}
              title="Heading 3"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <Heading3 className="h-4 w-4" />
            </button>
            <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
            <button
              type="button"
              onClick={() => insertFormatting("- ", "", "List item")}
              title="Bullet List"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting("1. ", "", "Numbered item")}
              title="Numbered List"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <ListOrdered className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting("> ", "", "Expedition quote...")}
              title="Blockquote"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <Quote className="h-4 w-4" />
            </button>
            <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
            <button
              type="button"
              onClick={handleLink}
              title="Insert Link"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <LinkIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleImage}
              title="Insert Image"
              className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1 bg-zinc-200/60 dark:bg-zinc-800 p-0.5 rounded-lg text-xs font-mono">
            <button
              type="button"
              onClick={() => setMode("write")}
              className={cn(
                "px-2.5 py-1 rounded-md transition-all flex items-center gap-1",
                mode === "write"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white font-semibold shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
              )}
            >
              <Edit3 className="h-3 w-3" />
              <span>Write</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={cn(
                "px-2.5 py-1 rounded-md transition-all flex items-center gap-1",
                mode === "preview"
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white font-semibold shadow-xs"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
              )}
            >
              <Eye className="h-3 w-3" />
              <span>Preview</span>
            </button>
          </div>
        </div>

        {/* Content Pane */}
        {mode === "write" ? (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            style={{ minHeight }}
            className="w-full p-4 bg-transparent text-sm text-zinc-900 dark:text-white font-sans focus:outline-none resize-y leading-relaxed"
          />
        ) : (
          <div
            style={{ minHeight }}
            dangerouslySetInnerHTML={{ __html: renderPreview(value) }}
            className="p-4 prose prose-zinc dark:prose-invert max-w-none text-sm overflow-y-auto"
          />
        )}
      </div>

      {error && <p className="text-xs text-rose-500 font-mono">{error}</p>}
    </div>
  );
}
