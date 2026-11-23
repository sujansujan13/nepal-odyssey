"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useTours, useDeleteTour, useDeleteToursBatch } from "@/hooks/queries/use-travel";
import { TextField, Checkbox, BatchActionBar, ConfirmDialog, toast } from "@/components/ui";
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
import { useDebounce } from "@/hooks/use-debounce";


function ToursDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const debouncedSearch = useDebounce(searchTerm, 300);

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

  // Confirmation dialog states
  const [singleDeleteTour, setSingleDeleteTour] = useState<{ id: string; title: string } | null>(null);
  const [isBatchDeleteOpen, setIsBatchDeleteOpen] = useState(false);

  const handleDeleteSingle = (id: string, tourTitle: string) => {
    setSingleDeleteTour({ id, title: tourTitle });
  };

  const confirmSingleDelete = async () => {
    if (!singleDeleteTour) return;
    const { id, title } = singleDeleteTour;
    try {
      await toast.promise(deleteTourMutation.mutateAsync(id), {
        loading: `Deleting "${title}"...`,
        success: `Tour "${title}" deleted.`,
        error: "Failed to delete tour.",
      });
      setSingleDeleteTour(null);
    } catch {
      // toast handles notification
    }
  };

  const handleDeleteBatch = () => {
    setIsBatchDeleteOpen(true);
  };

  const confirmBatchDelete = async () => {
    try {
      await toast.promise(deleteBatchMutation.mutateAsync(selectedIds), {
        loading: `Deleting ${selectedCount} selected tours...`,
        success: `${selectedCount} tours deleted successfully.`,
        error: "Failed to delete selected tours.",
      });
      clearSelection();
      setIsBatchDeleteOpen(false);
    } catch {
      // toast handles notification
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
      </div>

      {/* Floating Bottom Batch Actions Dock */}
      <BatchActionBar
        selectedCount={selectedCount}
        itemLabel="tour"
        onClear={clearSelection}
      >
        <button
          type="button"
          onClick={handleDeleteBatch}
          disabled={deleteBatchMutation.isPending}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs transition-colors shadow-xs disabled:opacity-50"
        >
          {deleteBatchMutation.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" />
          )}
          <span>{deleteBatchMutation.isPending ? "Deleting..." : "Delete Selected"}</span>
        </button>
      </BatchActionBar>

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
                          </div>
                          <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 truncate">
                            /{t.slug}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    {/* Publication Status */}
                    <TableCell className="flex flex-row gap-3 w-54 whitespace-nowrap">
                      <div>{t.isPublished ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                          <span>Published</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                          <span>Draft</span>
                        </span>
                      )}</div>
                      <div>{t.isFeatured ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-primary/10 border border-primary/30 text-primary dark:text-primary/60">
                          <Sparkles className="h-2.5 w-2.5" />
                          <span>Featured</span>
                        </span>
                      ) : null}</div>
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

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={Boolean(singleDeleteTour)}
        onClose={() => setSingleDeleteTour(null)}
        onConfirm={confirmSingleDelete}
        title="Delete Tour?"
        description={
          <span>
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
              &quot;{singleDeleteTour?.title}&quot;
            </strong>
            ? This will permanently remove its itineraries, departures, and pricing.
          </span>
        }
        confirmText="Delete Tour"
        variant="destructive"
        isLoading={deleteTourMutation.isPending}
      />

      <ConfirmDialog
        isOpen={isBatchDeleteOpen}
        onClose={() => setIsBatchDeleteOpen(false)}
        onConfirm={confirmBatchDelete}
        title={`Delete ${selectedCount} Tours?`}
        description={
          <span>
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
              {selectedCount} selected tour(s)
            </strong>
            ? This action is permanent and cannot be undone.
          </span>
        }
        confirmText={`Delete ${selectedCount} Tours`}
        variant="destructive"
        isLoading={deleteBatchMutation.isPending}
      />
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
