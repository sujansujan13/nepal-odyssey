"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useBlogs, useDeleteBlog, useDeleteBlogsBatch } from "@/hooks/queries/use-travel";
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
  Trash2,
  Edit3,
  ExternalLink,
  Search,
  BookOpenText,
  Clock,
  Sparkles,
  User,
  Loader2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { IBlog } from "@starter/types";
import { useDebounce } from "@/hooks/use-debounce";

function BlogsDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const debouncedSearch = useDebounce(searchTerm, 300)

  const { data, isLoading, isFetching } = useBlogs({
    search: debouncedSearch.trim() || undefined,
    includeUnpublished: true,
    page,
    limit: pageSize,
  });

  const blogs = data?.blogs || [];
  const totalItems = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const deleteBlogMutation = useDeleteBlog();
  const deleteBatchMutation = useDeleteBlogsBatch();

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
  } = useRowSelection<IBlog>();

  // Confirmation dialog states
  const [singleDeleteBlog, setSingleDeleteBlog] = useState<{ id: string; title: string } | null>(null);
  const [isBatchDeleteOpen, setIsBatchDeleteOpen] = useState(false);

  const handleDeleteSingle = (id: string, blogTitle: string) => {
    setSingleDeleteBlog({ id, title: blogTitle });
  };

  const confirmSingleDelete = async () => {
    if (!singleDeleteBlog) return;
    const { id, title } = singleDeleteBlog;
    try {
      toast.promise(deleteBlogMutation.mutateAsync(id), {
        loading: `Deleting "${title}"...`,
        success: `Article "${title}" deleted.`,
        error: "Failed to delete article.",
      });
      setSingleDeleteBlog(null);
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
        loading: `Deleting ${selectedCount} selected articles...`,
        success: `${selectedCount} articles deleted successfully.`,
        error: "Failed to delete selected articles.",
      });
      clearSelection();
      setIsBatchDeleteOpen(false);
    } catch {
      // toast handles notification
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
            Blogs
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Author, edit, and publish expedition guides, cultural notes, and field stories with server search.
          </p>
        </div>

        <Link
          href="/dashboard/blogs/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>Write Blog</span>
        </Link>
      </div>

      {/* Search Input & Server Query Feedback */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="max-w-md w-full relative">
          <TextField
            placeholder="Search articles by title, excerpt, or tag on server..."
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
        itemLabel="article"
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
                  checked={isAllSelected(blogs)}
                  indeterminate={isPartiallySelected(blogs)}
                  onChange={() => toggleSelectAll(blogs)}
                  aria-label="Select all articles on current page"
                />
              </TableHead>

              {/* Serial Number (SN) */}
              <TableHead className="w-14 text-center">SN</TableHead>

              {/* Main Columns */}
              <TableHead className="w-full min-w-[280px]">Article & Byline</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={7} rows={5} />
            ) : blogs.length === 0 ? (
              <TableEmpty
                colSpan={7}
                icon={BookOpenText}
                title={debouncedSearch ? "No matching articles found on server" : "No articles written yet"}
                description={
                  debouncedSearch
                    ? `Server search returned zero articles for "${debouncedSearch}". Try another keyword.`
                    : "Compose your first expedition field story or wilderness safety guide."
                }
                action={
                  !debouncedSearch ? (
                    <Link
                      href="/dashboard/blogs/create"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Write Article</span>
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              blogs.map((b, index) => {
                const rowSelected = isSelected(b.id);
                const serialNumber = (page - 1) * pageSize + index + 1;

                return (
                  <TableRow
                    key={b.id}
                    className={cn(rowSelected && "bg-amber-500/5 dark:bg-amber-500/10")}
                  >
                    {/* Row Select Checkbox */}
                    <TableCell className="w-12 px-3 text-center">
                      <Checkbox
                        checked={rowSelected}
                        onChange={() => toggleSelect(b)}
                        aria-label={`Select ${b.title}`}
                      />
                    </TableCell>

                    {/* Serial Number (SN) */}
                    <TableCell className="w-14 text-center font-mono text-xs text-zinc-400 dark:text-zinc-500">
                      #{serialNumber}
                    </TableCell>

                    {/* Article & Author */}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-800">
                          <img
                            src={b.coverImage}
                            alt={b.title}
                            className="h-full w-full object-cover object-center"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/dashboard/blogs/${b.id}/edit`}
                              className="font-semibold text-zinc-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors line-clamp-1"
                            >
                              {b.title}
                            </Link>
                            {b.isFeatured && (
                              <span
                                title="Featured Article"
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold shrink-0"
                              >
                                <Sparkles className="h-2.5 w-2.5" />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold capitalize bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 whitespace-nowrap">
                        {b.category.replace(/_/g, " ")}
                      </span>
                    </TableCell>


                    {/* Status */}
                    <TableCell>
                      {b.isPublished ? (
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
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/blog/${b.slug}`}
                          target="_blank"
                          title="View Public Article"
                          className="p-2 rounded-lg text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/dashboard/blogs/${b.id}/edit`}
                          title="Edit Article"
                          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteSingle(b.id, b.title)}
                          title="Delete Article"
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
              itemLabel="articles"
            />
          </div>
        )}
      </TableContainer>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={Boolean(singleDeleteBlog)}
        onClose={() => setSingleDeleteBlog(null)}
        onConfirm={confirmSingleDelete}
        title="Delete Article?"
        description={
          <span>
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
              &quot;{singleDeleteBlog?.title}&quot;
            </strong>
            ? This action cannot be undone.
          </span>
        }
        confirmText="Delete Article"
        variant="destructive"
        isLoading={deleteBlogMutation.isPending}
      />

      <ConfirmDialog
        isOpen={isBatchDeleteOpen}
        onClose={() => setIsBatchDeleteOpen(false)}
        onConfirm={confirmBatchDelete}
        title={`Delete ${selectedCount} Articles?`}
        description={
          <span>
            Are you sure you want to delete{" "}
            <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">
              {selectedCount} selected article(s)
            </strong>
            ? This action is permanent and cannot be undone.
          </span>
        }
        confirmText={`Delete ${selectedCount} Articles`}
        variant="destructive"
        isLoading={deleteBatchMutation.isPending}
      />
    </div>
  );
}

export default function BlogsDashboardPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <BlogsDashboardContent />
    </Suspense>
  );
}
