"use client";

import React, { useState, useMemo, Suspense } from "react";
import {
  useDestinations,
  useCountries,
  useDeleteDestination,
  useDeleteDestinationsBatch,
} from "@/hooks/queries/use-travel";
import { BatchActionBar, ConfirmDialog, toast } from "@/components/ui";
import { Pagination } from "@/components/ui/pagination";
import { useRowSelection } from "@/hooks/use-row-selection";
import { useDebounce } from "@/hooks/use-debounce";
import { Trash2, Loader2 } from "lucide-react";
import type { IDestination } from "@starter/types";
import { DestinationToolbar } from "./_components/destination-toolbar";
import { DestinationTable } from "./_components/destination-table";

function DestinationsDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const debouncedSearch = useDebounce(searchTerm, 300);

  // Queries
  const { data: destinations = [], isLoading, isFetching } = useDestinations();
  const { data: countries = [] } = useCountries(true);

  // Country ID to Name lookup map
  const countriesMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of countries) {
      if (c.id) map[c.id] = c.name;
      if ((c as any)._id) map[(c as any)._id] = c.name;
    }
    return map;
  }, [countries]);

  // Client search filtering
  const filteredDestinations = useMemo(() => {
    if (!debouncedSearch.trim()) return destinations;
    const lower = debouncedSearch.toLowerCase().trim();
    return destinations.filter((d) => {
      const countryName = countriesMap[d.countryId]?.toLowerCase() || "";
      return (
        d.name.toLowerCase().includes(lower) ||
        d.slug.toLowerCase().includes(lower) ||
        d.description.toLowerCase().includes(lower) ||
        countryName.includes(lower)
      );
    });
  }, [destinations, debouncedSearch, countriesMap]);

  // Client Pagination
  const totalItems = filteredDestinations.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const paginatedDestinations = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return filteredDestinations.slice(startIndex, startIndex + pageSize);
  }, [filteredDestinations, page, pageSize]);

  // Reset page when search term changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  // Mutations
  const deleteDestinationMutation = useDeleteDestination();
  const deleteBatchMutation = useDeleteDestinationsBatch();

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
  } = useRowSelection<IDestination>();

  // Confirmation dialog states
  const [singleDeleteDest, setSingleDeleteDest] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [isBatchDeleteOpen, setIsBatchDeleteOpen] = useState(false);

  const handleDeleteSingle = (id: string, name: string) => {
    setSingleDeleteDest({ id, name });
  };

  const confirmSingleDelete = async () => {
    if (!singleDeleteDest) return;
    const { id, name } = singleDeleteDest;
    try {
      await toast.promise(deleteDestinationMutation.mutateAsync(id), {
        loading: `Deleting "${name}"...`,
        success: `Destination "${name}" deleted.`,
        error: "Failed to delete destination.",
      });
      setSingleDeleteDest(null);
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
        loading: `Deleting ${selectedCount} selected destinations...`,
        success: `${selectedCount} destinations deleted successfully.`,
        error: "Failed to delete selected destinations.",
      });
      clearSelection();
      setIsBatchDeleteOpen(false);
    } catch {
      // toast handles notification
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Actions Toolbar */}
      <DestinationToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        isFetching={isFetching}
      />

      {/* Floating Bottom Batch Actions Dock */}
      <BatchActionBar
        selectedCount={selectedCount}
        itemLabel="destination"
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

      {/* Modern UI Table */}
      <DestinationTable
        destinations={paginatedDestinations}
        countriesMap={countriesMap}
        isLoading={isLoading}
        searchTerm={debouncedSearch}
        page={page}
        pageSize={pageSize}
        isSelected={isSelected}
        toggleSelect={toggleSelect}
        toggleSelectAll={toggleSelectAll}
        isAllSelected={isAllSelected}
        isPartiallySelected={isPartiallySelected}
        onDeleteSingle={handleDeleteSingle}
      />

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={(newPage) => setPage(newPage)}
            itemLabel="destinations"
          />
        </div>
      )}

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={Boolean(singleDeleteDest)}
        onClose={() => setSingleDeleteDest(null)}
        onConfirm={confirmSingleDelete}
        title="Delete Destination?"
        description={
          <span>
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
              &quot;{singleDeleteDest?.name}&quot;
            </strong>
            ? This action cannot be undone and may affect associated tours.
          </span>
        }
        confirmText="Delete Destination"
        variant="destructive"
        isLoading={deleteDestinationMutation.isPending}
      />

      <ConfirmDialog
        isOpen={isBatchDeleteOpen}
        onClose={() => setIsBatchDeleteOpen(false)}
        onConfirm={confirmBatchDelete}
        title={`Delete ${selectedCount} Destinations?`}
        description={
          <span>
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
              {selectedCount} selected destination(s)
            </strong>
            ? This action is permanent and cannot be undone.
          </span>
        }
        confirmText={`Delete ${selectedCount} Destinations`}
        variant="destructive"
        isLoading={deleteBatchMutation.isPending}
      />
    </div>
  );
}

export default function DestinationsDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
      }
    >
      <DestinationsDashboardContent />
    </Suspense>
  );
}
