"use client";

import React from "react";
import Link from "next/link";
import { TextField } from "@/components/ui";
import { Plus, Search, Loader2 } from "lucide-react";

interface DestinationToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  isFetching?: boolean;
}

export function DestinationToolbar({
  searchTerm,
  onSearchChange,
  isFetching = false,
}: DestinationToolbarProps) {
  return (
    <div className="space-y-4">
      {/* Page Title & CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
            Destinations
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Explore and manage Himalayan geographical regions, permits, and seasonal access.
          </p>
        </div>

        <Link
          href="/dashboard/destinations/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Destination</span>
        </Link>
      </div>

      {/* Search Input */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-md w-full relative">
          <TextField
            placeholder="Search destinations by name, slug, or description..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={
              isFetching ? (
                <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
              ) : (
                <Search className="h-4 w-4" />
              )
            }
            clearable={Boolean(searchTerm)}
            onClear={() => onSearchChange("")}
          />
        </div>
      </div>
    </div>
  );
}
