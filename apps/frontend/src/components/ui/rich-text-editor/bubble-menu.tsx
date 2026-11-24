"use client";

import React from "react";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Link as LinkIcon,
  Heading1,
  Heading2,
  Heading3,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BubbleFormatMenuProps {
  editor: Editor | null;
  onOpenLinkModal: () => void;
}

export function BubbleFormatMenu({ editor, onOpenLinkModal }: BubbleFormatMenuProps) {
  // Use useEditorState to subscribe to formatting changes inside the BubbleMenu as well
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      const ed = ctx.editor;
      if (!ed) {
        return {
          isBold: false,
          isItalic: false,
          isUnderline: false,
          isStrike: false,
          isCode: false,
          isH1: false,
          isH2: false,
          isH3: false,
          isLink: false,
        };
      }
      return {
        isBold: ed.isActive("bold"),
        isItalic: ed.isActive("italic"),
        isUnderline: ed.isActive("underline"),
        isStrike: ed.isActive("strike"),
        isCode: ed.isActive("code"),
        isH1: ed.isActive("heading", { level: 1 }),
        isH2: ed.isActive("heading", { level: 2 }),
        isH3: ed.isActive("heading", { level: 3 }),
        isLink: ed.isActive("link"),
      };
    },
  });

  if (!editor) return null;

  const st = editorState ?? {
    isBold: false,
    isItalic: false,
    isUnderline: false,
    isStrike: false,
    isCode: false,
    isH1: false,
    isH2: false,
    isH3: false,
    isLink: false,
  };

  return (
    <BubbleMenu
      editor={editor}
      updateDelay={50}
      options={{
        strategy: "absolute",
        placement: "top",
        offset: 10,
        flip: {},
        shift: { padding: 8 },
      }}
      shouldShow={({ editor: currentEditor, from, to }) => {
        if (!currentEditor.isEditable) return false;
        const hasSelection = from !== to;
        const text = currentEditor.state.doc.textBetween(from, to, " ");
        return hasSelection && text.trim().length > 0;
      }}
      className="z-50 flex items-center gap-0.5 p-1.5 bg-white/95 dark:bg-zinc-900/95 text-zinc-800 dark:text-zinc-100 rounded-xl shadow-xl border border-zinc-200/90 dark:border-zinc-800 backdrop-blur-md select-none transition-all"
    >
      <button
        type="button"
        title="Bold (Ctrl+B)"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isBold
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <Bold className="h-4 w-4" />
      </button>

      <button
        type="button"
        title="Italic (Ctrl+I)"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isItalic
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <Italic className="h-4 w-4" />
      </button>

      <button
        type="button"
        title="Underline (Ctrl+U)"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isUnderline
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <UnderlineIcon className="h-4 w-4" />
      </button>

      <button
        type="button"
        title="Strikethrough"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isStrike
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <Strikethrough className="h-4 w-4" />
      </button>

      <button
        type="button"
        title="Inline Code"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isCode
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <Code className="h-4 w-4" />
      </button>

      <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 shrink-0" />

      <button
        type="button"
        title="Heading 1"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isH1
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <Heading1 className="h-4 w-4" />
      </button>

      <button
        type="button"
        title="Heading 2"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isH2
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <Heading2 className="h-4 w-4" />
      </button>

      <button
        type="button"
        title="Heading 3"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isH3
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <Heading3 className="h-4 w-4" />
      </button>

      <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 shrink-0" />

      <button
        type="button"
        title="Insert or Edit Link"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onOpenLinkModal}
        className={cn(
          "p-1.5 rounded-lg transition-colors cursor-pointer",
          st.isLink
            ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-500"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800",
        )}
      >
        <LinkIcon className="h-4 w-4" />
      </button>
    </BubbleMenu>
  );
}
