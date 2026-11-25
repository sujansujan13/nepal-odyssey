"use client";

import React from "react";
import Link from "next/link";
import { TableRow, TableCell } from "@/components/ui/table";
import { Checkbox } from "@/components/ui";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { IDestination } from "@starter/types";
import { DestinationRowActions } from "./destination-row-actions";

interface DestinationTableRowProps {
  destination: IDestination;
  countryName?: string;
  serialNumber: number;
  isSelected: boolean;
  onToggleSelect: () => void;
  onDelete: (id: string, name: string) => void;
}

export function DestinationTableRow({
  destination,
  countryName,
  serialNumber,
  isSelected,
  onToggleSelect,
  onDelete,
}: DestinationTableRowProps) {
  const displayCountry =
    countryName ||
    (destination as any).country?.name ||
    (typeof destination.countryId === "object" ? (destination.countryId as any)?.name : undefined);

  return (
    <TableRow
      className={cn(isSelected && "bg-amber-500/5 dark:bg-amber-500/10")}
    >
      {/* Row Select Checkbox */}
      <TableCell className="w-12 px-3 text-center">
        <Checkbox
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label={`Select ${destination.name}`}
        />
      </TableCell>

      {/* Serial Number (SN) */}
      <TableCell className="w-14 text-center font-mono text-xs text-zinc-400 dark:text-zinc-500">
        #{serialNumber}
      </TableCell>

      {/* Destination Dossier & Hero Thumbnail */}
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-800">
            <img
              src={destination.heroImage}
              alt={destination.name}
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/dashboard/destinations/${destination.id}/edit`}
                className="font-semibold text-zinc-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors line-clamp-1"
              >
                {destination.name}
              </Link>
            </div>
            <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 truncate">
              /{destination.slug}
            </div>
          </div>
        </div>
      </TableCell>

      {/* Country Badge */}
      <TableCell className="w-36 whitespace-nowrap">
        {displayCountry ? (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300">
            {displayCountry}
          </span>
        ) : (
          <span className="text-xs text-zinc-400">&mdash;</span>
        )}
      </TableCell>

      {/* Display Order */}
      <TableCell className="w-24 text-center whitespace-nowrap font-mono text-xs text-zinc-500 dark:text-zinc-400">
        #{destination.order || 1}
      </TableCell>

      {/* Featured Status Badge */}
      <TableCell className="w-36 whitespace-nowrap">
        {destination.isFeatured ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
            <Sparkles className="h-3 w-3" />
            <span>Featured</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400">
            <span>Standard</span>
          </span>
        )}
      </TableCell>

      {/* Actions */}
      <TableCell className="w-28 text-right">
        <DestinationRowActions
          id={destination.id}
          slug={destination.slug}
          name={destination.name}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  );
}
