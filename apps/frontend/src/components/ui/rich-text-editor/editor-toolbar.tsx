"use client";

import React from "react";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Pilcrow,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  List,
  ListOrdered,
  Quote,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Unlink,
  Image as ImageIcon,
  Video,
  Table as TableIcon,
  StickyNote,
  Minus,
  Undo,
  Redo,
  Columns3,
  Rows3,
  Trash2,
  Edit3,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ToolbarButton, ToolbarDivider, type ModalType, type EditorMode } from "./types";

interface EditorToolbarProps {
  editor: Editor | null;
  activeModal: ModalType;
  setActiveModal: (modal: ModalType) => void;
  mode: EditorMode;
  setMode: (mode: EditorMode) => void;
}

export function EditorToolbar({
  editor,
  activeModal,
  setActiveModal,
  mode,
  setMode,
}: EditorToolbarProps) {
  // Use Tiptap's official useEditorState hook to subscribe to every transaction & selection change!
  // This guarantees that whether cursor moves, text is typed, or formats change,
  // this toolbar re-evaluates isActive and canUndo/canRedo with 100% precision!
  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      const ed = ctx.editor;
      if (!ed) {
        return {
          canUndo: false,
          canRedo: false,
          isParagraph: false,
          isH1: false,
          isH2: false,
          isH3: false,
          isH4: false,
          isBold: false,
          isItalic: false,
          isUnderline: false,
          isStrike: false,
          isCode: false,
          isAlignLeft: false,
          isAlignCenter: false,
          isAlignRight: false,
          isAlignJustify: false,
          isBulletList: false,
          isOrderedList: false,
          isBlockquote: false,
          isCallout: false,
          isLink: false,
          isTable: false,
        };
      }

      const hasHeading = ed.isActive("heading");

      return {
        canUndo: ed.can().undo(),
        canRedo: ed.can().redo(),
        isParagraph: ed.isActive("paragraph") && !hasHeading,
        isH1: ed.isActive("heading", { level: 1 }),
        isH2: ed.isActive("heading", { level: 2 }),
        isH3: ed.isActive("heading", { level: 3 }),
        isH4: ed.isActive("heading", { level: 4 }),
        isBold: ed.isActive("bold"),
        isItalic: ed.isActive("italic"),
        isUnderline: ed.isActive("underline"),
        isStrike: ed.isActive("strike"),
        isCode: ed.isActive("code"),
        isAlignLeft: ed.isActive({ textAlign: "left" }),
        isAlignCenter: ed.isActive({ textAlign: "center" }),
        isAlignRight: ed.isActive({ textAlign: "right" }),
        isAlignJustify: ed.isActive({ textAlign: "justify" }),
        isBulletList: ed.isActive("bulletList"),
        isOrderedList: ed.isActive("orderedList"),
        isBlockquote: ed.isActive("blockquote"),
        isCallout: ed.isActive("callout"),
        isLink: ed.isActive("link"),
        isTable: ed.isActive("table"),
      };
    },
  });

  if (!editor) return null;

  const toggleModal = (target: Exclude<ModalType, null>) => {
    setActiveModal(activeModal === target ? null : target);
  };

  const isPreview = mode === "preview";
  const st = editorState ?? {
    canUndo: false,
    canRedo: false,
    isParagraph: false,
    isH1: false,
    isH2: false,
    isH3: false,
    isH4: false,
    isBold: false,
    isItalic: false,
    isUnderline: false,
    isStrike: false,
    isCode: false,
    isAlignLeft: false,
    isAlignCenter: false,
    isAlignRight: false,
    isAlignJustify: false,
    isBulletList: false,
    isOrderedList: false,
    isBlockquote: false,
    isCallout: false,
    isLink: false,
    isTable: false,
  };

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-zinc-50/90 dark:bg-zinc-950/90 border-b border-zinc-200 dark:border-zinc-800 backdrop-blur-xs select-none">
      {/* 1. Mode Switcher (Seamlessly inline with toolbar tools) */}
      <div className="flex items-center gap-0.5 bg-zinc-200/60 dark:bg-zinc-800 p-0.5 rounded-lg text-xs font-mono shrink-0">
        <button
          type="button"
          onClick={() => {
            setMode("write");
            setActiveModal(null);
          }}
          className={cn(
            "px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer",
            mode === "write"
              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white font-semibold shadow-xs"
              : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
          )}
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Write</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("preview");
            setActiveModal(null);
          }}
          className={cn(
            "px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 cursor-pointer",
            mode === "preview"
              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white font-semibold shadow-xs"
              : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white",
          )}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Preview</span>
        </button>
      </div>

      <ToolbarDivider />

      {/* 2. History (Undo / Redo) */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton
          title="Undo (Ctrl+Z)"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={isPreview || !st.canUndo}
        >
          <Undo className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={isPreview || !st.canRedo}
        >
          <Redo className="h-4 w-4" />
        </ToolbarButton>
      </div>

      <ToolbarDivider />

      {/* 3. Headings & Paragraph Typography */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton
          title="Paragraph / Normal Text"
          active={!isPreview && st.isParagraph}
          disabled={isPreview}
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          <Pilcrow className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 1"
          active={!isPreview && st.isH1}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Heading1 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 2"
          active={!isPreview && st.isH2}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 3"
          active={!isPreview && st.isH3}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 4"
          active={!isPreview && st.isH4}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
        >
          <Heading4 className="h-4 w-4" />
        </ToolbarButton>
      </div>

      <ToolbarDivider />

      {/* 4. Character Formatting */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton
          title="Bold (Ctrl+B)"
          active={!isPreview && st.isBold}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic (Ctrl+I)"
          active={!isPreview && st.isItalic}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Underline (Ctrl+U)"
          active={!isPreview && st.isUnderline}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Strikethrough"
          active={!isPreview && st.isStrike}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Inline Code"
          active={!isPreview && st.isCode}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="h-4 w-4" />
        </ToolbarButton>
      </div>

      <ToolbarDivider />

      {/* 5. Text Alignment */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton
          title="Align Left"
          active={!isPreview && st.isAlignLeft}
          disabled={isPreview}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeft className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Align Center"
          active={!isPreview && st.isAlignCenter}
          disabled={isPreview}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenter className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Align Right"
          active={!isPreview && st.isAlignRight}
          disabled={isPreview}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRight className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Justify"
          active={!isPreview && st.isAlignJustify}
          disabled={isPreview}
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        >
          <AlignJustify className="h-4 w-4" />
        </ToolbarButton>
      </div>

      <ToolbarDivider />

      {/* 6. Lists & Quotes */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton
          title="Bullet List"
          active={!isPreview && st.isBulletList}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered List"
          active={!isPreview && st.isOrderedList}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Blockquote"
          active={!isPreview && st.isBlockquote}
          disabled={isPreview}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Insert Callout Note (Info Banner)"
          active={!isPreview && (activeModal === "note" || st.isCallout)}
          disabled={isPreview}
          onClick={() => toggleModal("note")}
        >
          <StickyNote className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        </ToolbarButton>
        <ToolbarButton
          title="Horizontal Divider"
          disabled={isPreview}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus className="h-4 w-4" />
        </ToolbarButton>
      </div>

      <ToolbarDivider />

      {/* 7. Link Controls */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton
          title="Insert or Edit Link"
          active={!isPreview && (st.isLink || activeModal === "link")}
          disabled={isPreview}
          onClick={() => toggleModal("link")}
        >
          <LinkIcon className="h-4 w-4" />
        </ToolbarButton>
        {st.isLink && !isPreview && (
          <ToolbarButton
            title="Remove Link"
            onClick={() => editor.chain().focus().unsetLink().run()}
          >
            <Unlink className="h-4 w-4 text-rose-500" />
          </ToolbarButton>
        )}
      </div>

      <ToolbarDivider />

      {/* 8. Media & Tables */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton
          title="Upload Image from PC or URL"
          active={!isPreview && activeModal === "image"}
          disabled={isPreview}
          onClick={() => toggleModal("image")}
        >
          <ImageIcon className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Embed Video (YouTube / Web)"
          active={!isPreview && activeModal === "video"}
          disabled={isPreview}
          onClick={() => toggleModal("video")}
        >
          <Video className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Insert Table"
          active={!isPreview && (activeModal === "table" || st.isTable)}
          disabled={isPreview}
          onClick={() => toggleModal("table")}
        >
          <TableIcon className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* 9. Table Context Actions */}
      {st.isTable && !isPreview && (
        <>
          <ToolbarDivider />
          <div className="flex items-center gap-0.5 bg-amber-500/10 dark:bg-amber-500/20 px-1 py-0.5 rounded-lg border border-amber-500/30">
            <ToolbarButton
              title="Add Column"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
            >
              <Columns3 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </ToolbarButton>
            <ToolbarButton
              title="Add Row"
              onClick={() => editor.chain().focus().addRowAfter().run()}
            >
              <Rows3 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </ToolbarButton>
            <ToolbarButton
              title="Delete Table"
              onClick={() => editor.chain().focus().deleteTable().run()}
            >
              <Trash2 className="h-4 w-4 text-rose-500" />
            </ToolbarButton>
          </div>
        </>
      )}
    </div>
  );
}
