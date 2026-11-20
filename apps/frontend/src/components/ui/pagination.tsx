"use client";

import React, { useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  /** The current active page (1-based index) */
  currentPage: number;
  /** Total number of pages available */
  totalPages: number;
  /** Total count of items across all pages */
  totalItems?: number;
  /** Current number of items displayed per page */
  pageSize?: number;
  /** Available page size selection options (e.g. [10, 20, 50]) */
  pageSizeOptions?: number[];
  /** Callback fired when page number changes */
  onPageChange: (page: number) => void;
  /** Optional callback fired when page size changes */
  onPageSizeChange?: (newPageSize: number) => void;
  /** Disables controls and shows subtle loading opacity */
  isLoading?: boolean;
  /** Noun representing the item entity (e.g. "users", "records", "items") */
  itemLabel?: string;
  /** Number of page buttons shown on each side of the active page */
  siblingCount?: number;
  /** Optional additional CSS classes */
  className?: string;
}

type PaginationItem = number | "ellipsis-left" | "ellipsis-right";

/**
 * Pure helper algorithm to generate a sliding window of page numbers with smart ellipses.
 */
export function generatePaginationWindow(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): PaginationItem[] {
  // If total pages is small, show all numbers without ellipses
  const totalPageNumbersToShow = siblingCount * 2 + 5; // sibling count + first + last + current + 2 ellipses
  if (totalPages <= totalPageNumbersToShow) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const shouldShowLeftEllipsis = leftSiblingIndex > 2;
  const shouldShowRightEllipsis = rightSiblingIndex < totalPages - 2;

  // Case 1: No left ellipsis, only right ellipsis
  if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const leftItemCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis-right", totalPages];
  }

  // Case 2: No right ellipsis, only left ellipsis
  if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
    const rightItemCount = 3 + 2 * siblingCount;
    const rightRange = Array.from(
      { length: rightItemCount },
      (_, i) => totalPages - rightItemCount + i + 1,
    );
    return [1, "ellipsis-left", ...rightRange];
  }

  // Case 3: Both left and right ellipses needed
  if (shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const middleRange = Array.from(
      { length: rightSiblingIndex - leftSiblingIndex + 1 },
      (_, i) => leftSiblingIndex + i,
    );
    return [1, "ellipsis-left", ...middleRange, "ellipsis-right", totalPages];
  }

  return Array.from({ length: totalPages }, (_, i) => i + 1);
}

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
  isLoading = false,
  itemLabel = "items",
  siblingCount = 1,
  className,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);

  // Generate sliding pagination window
  const paginationRange = useMemo(
    () => generatePaginationWindow(safeCurrentPage, safeTotalPages, siblingCount),
    [safeCurrentPage, safeTotalPages, siblingCount],
  );

  // Calculate range bounds (e.g. "Showing 1 to 10 of 45 items")
  const startIndex =
    totalItems === 0 || !totalItems
      ? 0
      : pageSize
        ? (safeCurrentPage - 1) * pageSize + 1
        : 1;

  const endIndex =
    totalItems !== undefined
      ? pageSize
        ? Math.min(safeCurrentPage * pageSize, totalItems)
        : totalItems
      : undefined;

  const isFirstPage = safeCurrentPage <= 1;
  const isLastPage = safeCurrentPage >= safeTotalPages;

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/40 text-xs text-zinc-500 dark:text-zinc-400 transition-colors",
        isLoading && "opacity-75 pointer-events-none",
        className,
      )}
    >
      {/* 1. Item Count & Summary Info */}
      <div className="flex items-center gap-2">
        {totalItems !== undefined && (
          <span className="text-zinc-500 dark:text-zinc-400">
            {totalItems === 0 ? (
              <span>No {itemLabel} found</span>
            ) : (
              <>
                Showing{" "}
                <span className="font-medium text-zinc-900 dark:text-white">{startIndex}</span>
                {endIndex !== undefined && (
                  <>
                    {" "}to{" "}
                    <span className="font-medium text-zinc-900 dark:text-white">{endIndex}</span>
                  </>
                )}{" "}
                of{" "}
                <span className="font-medium text-zinc-900 dark:text-white">{totalItems}</span>{" "}
                {itemLabel}
              </>
            )}
          </span>
        )}
      </div>

      {/* 2. Controls Group (Page Size + Buttons) */}
      <div className="flex flex-wrap items-center gap-3 self-end sm:self-center">
        {/* Optional Page Size Selector */}
        {pageSizeOptions && onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 mr-2">
            <span className="text-[11px] hidden md:inline">Rows per page:</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              disabled={isLoading}
              className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 rounded-lg px-2 py-1 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-emerald-500 cursor-pointer transition-colors"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Navigation Button Group */}
        <div className="inline-flex items-center gap-1">
          {/* First Page Button */}
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={isFirstPage || isLoading}
            aria-label="Go to first page"
            className="h-8 w-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>

          {/* Previous Page Button */}
          <button
            type="button"
            onClick={() => onPageChange(safeCurrentPage - 1)}
            disabled={isFirstPage || isLoading}
            aria-label="Go to previous page"
            className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex items-center justify-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline text-xs">Prev</span>
          </button>

          {/* Numbered Page Buttons with Sliding Window */}
          <div className="hidden sm:flex items-center gap-1 mx-1">
            {paginationRange.map((item, index) => {
              if (item === "ellipsis-left" || item === "ellipsis-right") {
                return (
                  <span
                    key={`${item}-${index}`}
                    className="h-8 w-8 flex items-center justify-center text-zinc-400 dark:text-zinc-600 select-none"
                    aria-hidden="true"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </span>
                );
              }

              const isCurrent = item === safeCurrentPage;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  disabled={isLoading}
                  aria-label={`Page ${item}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "h-8 w-8 rounded-lg font-mono text-xs font-medium flex items-center justify-center transition-all",
                    isCurrent
                      ? "bg-emerald-500 text-black font-semibold shadow-sm"
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent hover:border-zinc-300 dark:hover:border-zinc-700/80",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* Compact indicator on mobile view */}
          <div className="sm:hidden px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
            {safeCurrentPage} / {safeTotalPages}
          </div>

          {/* Next Page Button */}
          <button
            type="button"
            onClick={() => onPageChange(safeCurrentPage + 1)}
            disabled={isLastPage || isLoading}
            aria-label="Go to next page"
            className="h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex items-center justify-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <span className="hidden sm:inline text-xs">Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          {/* Last Page Button */}
          <button
            type="button"
            onClick={() => onPageChange(safeTotalPages)}
            disabled={isLastPage || isLoading}
            aria-label="Go to last page"
            className="h-8 w-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
