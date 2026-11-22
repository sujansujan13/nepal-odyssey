"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useTours, useDeleteTour, useDeleteToursBatch } from "@/hooks/queries/use-travel";
import { TextField, Checkbox } from "@/components/ui";
import {
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
  TableSkeleton,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { useRowSelection } from "@/hooks/use-row-selection";
import {
  Plus,
  Search,
  Clock,
  Trash2,
  Edit3,
  ExternalLink,
  Compass,
  Mountain,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ITour } from "@starter/types";

function getDifficultyBadge(difficulty: string) {
  switch (difficulty) {
    case "easy":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
    case "moderate":
      return "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20";
    case "challenging":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20";
    case "strenuous":
      return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
    case "extreme":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20";
    default:
      return "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700";
  }
}

function ToursDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 12;

  // Debounce search term to drive server-based queries
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Server-based search & pagination query
  const { data: toursData, isLoading, isFetching } = useTours({
    search: debouncedSearch.trim() || undefined,
    includeUnpublished: true,
    page,
    limit: pageSize,
  });

  const tours = toursData?.tours || [];
  const totalItems = toursData?.total || 0;
  const totalPages = toursData?.totalPages || 1;

  const deleteTourMutation = useDeleteTour();
  const deleteBatchMutation = useDeleteToursBatch();

  // Multi-row selection hook
  const {
    isSelected,
    toggleSelect,
    toggleSelectAll,
    isAllSelected,
    isPartiallySelected,
    selectedCount,
    selectedIds,
    clearSelection,
  } = useRowSelection<ITour>();

  const handleDeleteSingle = async (id: string, tourTitle: string) => {
    if (confirm(`Are you sure you want to delete "${tourTitle}"?`)) {
      await deleteTourMutation.mutateAsync(id);
    }
  };

  const handleDeleteBatch = async () => {
    if (
      confirm(
        `Are you sure you want to delete ${selectedCount} selected tour(s)? This action cannot be undone.`,
      )
    ) {
      await deleteBatchMutation.mutateAsync(selectedIds);
      clearSelection();
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
            Tours
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Manage itineraries, pricing, elevation profiles, and catalog publication with server search.
          </p>
        </div>

        <Link
          href="/dashboard/tours/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Tour</span>
        </Link>
      </div>

      {/* Search Input & Server Query Feedback */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-md w-full relative">
          <TextField
            placeholder="Search tours by title, slug, or overview on server..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={
              isFetching ? (
                <Loader2 className="h-4 w-4 animate-spin text-amber-500" />
              ) : (
                <Search className="h-4 w-4" />
              )
            }
            clearable={Boolean(searchTerm)}
            onClear={() => setSearchTerm("")}
          />
        </div>

        {/* Selected Items Batch Actions Bar */}
        {selectedCount > 0 && (
          <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs animate-in fade-in duration-150">
            <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
              {selectedCount} tour(s) selected
            </span>

            <button
              type="button"
              onClick={handleDeleteBatch}
              disabled={deleteBatchMutation.isPending}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs transition-colors shadow-xs disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{deleteBatchMutation.isPending ? "Deleting..." : "Delete Selected"}</span>
            </button>

            <button
              type="button"
              onClick={clearSelection}
              className="p-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              title="Clear Selection"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Modern UI Table Component */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              {/* Checkbox Column */}
              <TableHead className="w-12 px-3 text-center">
                <Checkbox
                  checked={isAllSelected(tours)}
                  indeterminate={isPartiallySelected(tours)}
                  onChange={() => toggleSelectAll(tours)}
                  aria-label="Select all tours on current page"
                />
              </TableHead>

              {/* Serial Number (SN) */}
              <TableHead className="w-14 text-center">SN</TableHead>

              {/* Main Columns */}
              <TableHead className="w-full min-w-[280px]">Tour Dossier</TableHead>
              <TableHead className="w-36 whitespace-nowrap">Status</TableHead>
              <TableHead className="w-28 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={5} rows={5} />
            ) : tours.length === 0 ? (
              <TableEmpty
                colSpan={5}
                icon={Compass}
                title={debouncedSearch ? "No matching tours found on server" : "No tours published yet"}
                description={
                  debouncedSearch
                    ? `Server search returned zero tours for "${debouncedSearch}". Try a different keyword.`
                    : "Create your first Himalayan expedition tour to populate the public catalog."
                }
                action={
                  !debouncedSearch ? (
                    <Link
                      href="/dashboard/tours/create"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create Tour</span>
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              tours.map((t, index) => {
                const rowSelected = isSelected(t.id);
                const serialNumber = (page - 1) * pageSize + index + 1;

                return (
                  <TableRow
                    key={t.id}
                    className={cn(rowSelected && "bg-amber-500/5 dark:bg-amber-500/10")}
                  >
                    {/* Row Select Checkbox */}
                    <TableCell className="w-12 px-3 text-center">
                      <Checkbox
                        checked={rowSelected}
                        onChange={() => toggleSelect(t)}
                        aria-label={`Select ${t.title}`}
                      />
                    </TableCell>

                    {/* Serial Number (SN) */}
                    <TableCell className="w-14 text-center font-mono text-xs text-zinc-400 dark:text-zinc-500">
                      #{serialNumber}
                    </TableCell>

                    {/* Tour Dossier & Thumbnail */}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-800">
                          <img
                            src={t.coverImage}
                            alt={t.title}
                            className="h-full w-full object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/dashboard/tours/${t.id}/edit`}
                              className="font-semibold text-zinc-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors line-clamp-1"
                            >
                              {t.title}
                            </Link>
                            {t.isFeatured && (
                              <span
                                title="Featured Flagship Tour"
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold shrink-0"
                              >
                                <Sparkles className="h-2.5 w-2.5" />
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 truncate">
                            /{t.slug}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    {/* Publication Status */}
                    <TableCell className="w-36 whitespace-nowrap">
                      {t.isPublished ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                          <span>Published</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                          <span>Draft</span>
                        </span>
                      )}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="w-28 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/tours/${t.slug}`}
                          target="_blank"
                          title="View Public Dossier"
                          className="p-2 rounded-lg text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/dashboard/tours/${t.id}/edit`}
                          title="Edit Tour"
                          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteSingle(t.id, t.title)}
                          title="Delete Tour"
                          className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {/* Server Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={(newPage) => setPage(newPage)}
              itemLabel="tours"
            />
          </div>
        )}
      </TableContainer>
    </div>
  );
}

export default function ToursDashboardPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <ToursDashboardContent />
    </Suspense>
  );
}
