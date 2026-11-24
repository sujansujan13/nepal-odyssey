"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import TextAlign from "@tiptap/extension-text-align";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import Placeholder from "@tiptap/extension-placeholder";
import { marked } from "marked";
import { Callout } from "./callout-extension";

import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import type { RichTextEditorProps, ModalType, EditorMode } from "./types";
import { EditorToolbar } from "./editor-toolbar";
import { LinkModal } from "./link-modal";
import { MediaModal } from "./media-modal";
import { TableModal } from "./table-modal";
import { NoteModal } from "./note-modal";
import { BubbleFormatMenu } from "./bubble-menu";

export type { RichTextEditorProps, EditorMode };

/**
 * Normalizes input string: if the string contains markdown syntax
 * (e.g., starts with '#', contains lists '- ', blockquotes '> ', etc.)
 * but does not contain HTML tags, convert it to valid HTML so Tiptap parses
 * actual <h1>, <h2>, <ul>, etc. nodes instead of plain text characters.
 */
function normalizeToHtml(content?: string): string {
  if (!content || !content.trim()) return "";
  const trimmed = content.trim();

  // If already contains HTML block tags, treat as HTML directly
  const hasHtmlTags = /<\/?([a-z1-6]+)(?:\s+[^>]*>|>)/i.test(trimmed);
  if (hasHtmlTags) {
    return trimmed;
  }

  // If it's markdown or plain text with markdown patterns, parse through marked
  try {
    const parsed = marked.parse(trimmed, { async: false }) as string;
    return parsed.trim();
  } catch {
    return trimmed;
  }
}

export function RichTextEditor({
  value = "",
  onChange,
  placeholder = "Write detailed overview, trip dossier, or story here...",
  label,
  noticeText,
  required,
  error,
  minHeight = "280px",
  maxHeight,
  className,
  disabled = false,
}: RichTextEditorProps) {
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [mode, setMode] = useState<EditorMode>("write");
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [, setSelectionVersion] = useState(0);
  const isInternalChangeRef = useRef(false);

  // Compute initial parsed HTML representation
  const initialHtml = useMemo(() => normalizeToHtml(value), []);

  // Initialize Tiptap Editor
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4],
        },
        codeBlock: {
          HTMLAttributes: {
            class:
              "bg-zinc-900 text-zinc-100 p-4 rounded-xl font-mono text-sm my-3 border border-zinc-800",
          },
        },
        bulletList: {
          HTMLAttributes: {
            class: "list-disc list-outside pl-6 space-y-1 my-3",
          },
        },
        orderedList: {
          HTMLAttributes: {
            class: "list-decimal list-outside pl-6 space-y-1 my-3",
          },
        },
        blockquote: {
          HTMLAttributes: {
            class:
              "border-l-4 border-amber-500 pl-4 py-1 italic my-4 text-zinc-700 dark:text-zinc-300 bg-amber-500/5 rounded-r-lg",
          },
        },
        horizontalRule: {
          HTMLAttributes: {
            class: "border-t border-zinc-200 dark:border-zinc-800 my-6",
          },
        },
      }),
      Underline,
      Link.configure({
        openOnClick: true,
        autolink: true,
        defaultProtocol: "https",
        HTMLAttributes: {
          class:
            "text-amber-600 dark:text-amber-400 font-medium underline underline-offset-4 hover:text-amber-700 transition-colors cursor-pointer",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
        HTMLAttributes: {
          class:
            "rounded-xl border border-zinc-200 dark:border-zinc-800 max-w-full my-4 shadow-sm object-cover",
        },
      }),
      Youtube.configure({
        inline: false,
        width: 640,
        height: 360,
        HTMLAttributes: {
          class:
            "rounded-2xl overflow-hidden aspect-video w-full max-w-2xl mx-auto my-4 shadow-md border border-zinc-200 dark:border-zinc-800",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class:
            "border-collapse table-auto w-full text-sm my-4 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden",
        },
      }),
      TableRow,
      TableHeader.configure({
        HTMLAttributes: {
          class:
            "border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800/60 p-2 font-semibold text-left",
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: "border border-zinc-200 dark:border-zinc-800 p-2",
        },
      }),
      Callout,
      Placeholder.configure({
        placeholder,
        emptyEditorClass:
          "is-editor-empty before:content-[attr(data-placeholder)] before:text-zinc-400 before:float-left before:pointer-events-none before:h-0",
      }),
    ],
    editorProps: {
      attributes: {
        class:
          "focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 outline-none",
      },
    },
    content: initialHtml,
    editable: !disabled,
    immediatelyRender: false, // Essential for Next.js SSR hydration
    onUpdate: ({ editor }) => {
      isInternalChangeRef.current = true;
      const html = editor.getHTML();
      const isBlank = html === "<p></p>" || html.trim() === "";
      onChange(isBlank ? "" : html);
      setSelectionVersion((v) => v + 1);
    },
    onSelectionUpdate: () => {
      setSelectionVersion((v) => v + 1);
    },
    onTransaction: () => {
      setSelectionVersion((v) => v + 1);
    },
  });

  // Sync external value updates (e.g. form reset, async data fetch)
  useEffect(() => {
    if (!editor || editor.isDestroyed || !editor.schema || !editor.state) return;

    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }

    try {
      const currentHtml = editor.getHTML();
      const normalizedNew = normalizeToHtml(value);
      const isEquivalentEmpty =
        (!normalizedNew || normalizedNew === "") && (currentHtml === "<p></p>" || !currentHtml);

      if (normalizedNew !== currentHtml && !isEquivalentEmpty) {
        editor.commands.setContent(normalizedNew, { emitUpdate: false });
      }
    } catch {
      // Prevent crash during view teardown or unmount
    }
  }, [value, editor]);

  // Sync disabled state
  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      editor.setEditable(!disabled && mode === "write");
    }
  }, [disabled, mode, editor]);

  // Word and character counts
  const wordCount =
    editor?.storage.characterCount?.words?.() ??
    (value.trim()
      ? value
          .replace(/<[^>]*>/g, " ")
          .trim()
          .split(/\s+/)
          .filter(Boolean).length
      : 0);

  const charCount =
    editor?.storage.characterCount?.characters?.() ??
    value.replace(/<[^>]*>/g, "").length;

  return (
    <div className={cn("space-y-1.5", className)}>
      {(label || noticeText) && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {label && (
              <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold select-none">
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
                  aria-label="Field information notice"
                  onClick={() => setIsNoticeOpen((prev) => !prev)}
                  className="text-zinc-400 hover:text-amber-500 focus:outline-none transition-colors cursor-pointer p-0.5"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>

                {isNoticeOpen && (
                  <div
                    role="tooltip"
                    className="absolute left-full top-1/2 -translate-y-1/2 ml-2 z-50 w-64 p-2 text-xs font-normal text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700 animate-in fade-in zoom-in-95 duration-150"
                  >
                    {noticeText}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-white dark:border-r-zinc-800" />
                  </div>
                )}
              </div>
            )}
          </div>

          <span className="text-[10px] font-mono text-zinc-400">
            {wordCount} words • {charCount} chars
          </span>
        </div>
      )}

      {/* Editor Main Container */}
      <div className="relative border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 shadow-xs focus-within:ring-2 focus-within:ring-amber-500/20 focus-within:border-amber-500/40 transition-all">
        {/* Modular Toolbar */}
        <EditorToolbar
          editor={editor}
          activeModal={activeModal}
          setActiveModal={setActiveModal}
          mode={mode}
          setMode={setMode}
        />

        {/* Modal Panels (Only active in write mode) */}
        {mode === "write" && (
          <>
            {activeModal === "link" && (
              <LinkModal editor={editor} onClose={() => setActiveModal(null)} />
            )}

            {(activeModal === "image" || activeModal === "video") && (
              <MediaModal
                type={activeModal}
                editor={editor}
                onClose={() => setActiveModal(null)}
              />
            )}

            {activeModal === "table" && (
              <TableModal editor={editor} onClose={() => setActiveModal(null)} />
            )}

            {activeModal === "note" && (
              <NoteModal editor={editor} onClose={() => setActiveModal(null)} />
            )}
          </>
        )}

        {/* Write Mode vs Preview Mode Surface */}
        {mode === "write" ? (
          <div
            style={{
              minHeight,
              maxHeight: maxHeight ?? undefined,
            }}
            onClick={() => editor?.commands.focus()}
            className={cn(
              "relative cursor-text overflow-y-auto",
              maxHeight && "overflow-y-auto",
            )}
          >
            {/* Word-like Floating Bubble Formatting Menu on Selection */}
            <BubbleFormatMenu
              editor={editor}
              onOpenLinkModal={() => setActiveModal("link")}
            />

            <EditorContent
              editor={editor}
              className="tiptap-prose p-4 prose prose-zinc dark:prose-invert max-w-none text-sm leading-relaxed focus:outline-none focus:ring-0 focus-visible:outline-none min-h-[inherit]"
            />
          </div>
        ) : (
          <div
            style={{
              minHeight,
              maxHeight: maxHeight ?? undefined,
            }}
            className="p-5 prose prose-zinc dark:prose-invert max-w-none text-sm leading-relaxed overflow-y-auto bg-zinc-50/50 dark:bg-zinc-950/40"
          >
            {value && value !== "<p></p>" && value.trim() !== "" ? (
              <div dangerouslySetInnerHTML={{ __html: normalizeToHtml(value) }} />
            ) : (
              <div className="py-12 text-center text-zinc-400 dark:text-zinc-600 italic font-mono text-xs">
                Nothing composed yet. Switch to the Write tab to start writing.
              </div>
            )}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-rose-500 font-mono">{error}</p>}
    </div>
  );
}
