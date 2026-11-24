"use client";

import React, { useState } from "react";
import type { Editor } from "@tiptap/react";
import { Check, X } from "lucide-react";

interface TableModalProps {
  editor: Editor | null;
  onClose: () => void;
}

export function TableModal({ editor, onClose }: TableModalProps) {
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  if (!editor) return null;

  const handleInsertTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({ rows: tableRows, cols: tableCols, withHeaderRow: true })
      .run();
    onClose();
  };

  return (
    <div className="p-3 bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 animate-in fade-in slide-in-from-top-1 duration-150">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
          <span>Rows:</span>
          <input
            type="number"
            min={1}
            max={20}
            value={tableRows}
            onChange={(e) => setTableRows(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-16 px-2.5 py-1 text-xs rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-mono"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
          <span>Columns:</span>
          <input
            type="number"
            min={1}
            max={10}
            value={tableCols}
            onChange={(e) => setTableCols(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-16 px-2.5 py-1 text-xs rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white font-mono"
          />
        </div>
        <button
          type="button"
          onClick={handleInsertTable}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-zinc-950 text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
        >
          <Check className="h-4 w-4" />
          <span>Create Table</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 ml-auto cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
