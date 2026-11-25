"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Edit3, Trash2 } from "lucide-react";

interface DestinationRowActionsProps {
  id: string;
  slug: string;
  name: string;
  onDelete: (id: string, name: string) => void;
}

export function DestinationRowActions({
  id,
  slug,
  name,
  onDelete,
}: DestinationRowActionsProps) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        href={`/destinations/${slug}`}
        target="_blank"
        title="View Public Dossier"
        className="p-2 rounded-lg text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
      >
        <ExternalLink className="h-4 w-4" />
      </Link>
      <Link
        href={`/dashboard/destinations/${id}/edit`}
        title="Edit Destination"
        className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
      >
        <Edit3 className="h-4 w-4" />
      </Link>
      <button
        type="button"
        onClick={() => onDelete(id, name)}
        title="Delete Destination"
        className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
