"use client";

import React, { useState, useEffect } from "react";
import type { Editor } from "@tiptap/react";
import { Check, X } from "lucide-react";

interface LinkModalProps {
  editor: Editor | null;
  onClose: () => void;
}

export function LinkModal({ editor, onClose }: LinkModalProps) {
  const [linkUrl, setLinkUrl] = useState("");
  const [linkOpenNewTab, setLinkOpenNewTab] = useState(true);

  useEffect(() => {
    if (!editor) return;
    const prevUrl = editor.getAttributes("link").href || "";
    setLinkUrl(prevUrl);
    setLinkOpenNewTab(editor.getAttributes("link").target === "_blank");
  }, [editor]);

  if (!editor) return null;

  const handleApply = () => {
    if (linkUrl.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      onClose();
      return;
    }

    let formattedUrl = linkUrl.trim();
    if (
      !/^https?:\/\//i.test(formattedUrl) &&
      !formattedUrl.startsWith("mailto:") &&
      !formattedUrl.startsWith("/")
    ) {
      formattedUrl = `https://${formattedUrl}`;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({
        href: formattedUrl,
        target: linkOpenNewTab ? "_blank" : "_self",
        rel: linkOpenNewTab ? "noopener noreferrer" : undefined,
      })
      .run();

    onClose();
  };

  return (
    <div className="p-3 bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-top-1 duration-150">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl">
        <div className="relative flex-1">
          <input
            type="url"
            placeholder="Paste URL (e.g. https://domain.com/overview)..."
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApply();
              }
            }}
            autoFocus
            className="w-full text-xs font-mono px-3 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-zinc-900 dark:text-white"
          />
        </div>

        <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 select-none cursor-pointer">
          <input
            type="checkbox"
            checked={linkOpenNewTab}
            onChange={(e) => setLinkOpenNewTab(e.target.checked)}
            className="rounded text-amber-500 focus:ring-amber-400"
          />
          <span>Open in new tab</span>
        </label>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 text-xs font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Apply</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
