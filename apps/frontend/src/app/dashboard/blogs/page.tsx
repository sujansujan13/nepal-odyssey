"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useBlogs, useDeleteBlog } from "@/hooks/queries/use-travel";
import { TextField } from "@/components/ui";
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
} from "lucide-react";

function BlogsDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading } = useBlogs({ limit: 100 });
  const deleteBlogMutation = useDeleteBlog();

  const blogs = data?.blogs || [];

  const filteredBlogs = blogs.filter((b) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const titleMatch = b.title.toLowerCase().includes(term);
    const slugMatch = b.slug.toLowerCase().includes(term);
    const categoryMatch = b.category.toLowerCase().includes(term);
    const authorMatch = b.author?.name?.toLowerCase().includes(term);
    return titleMatch || slugMatch || categoryMatch || authorMatch;
  });

  const handleDelete = async (id: string, blogTitle: string) => {
    if (confirm(`Are you sure you want to delete "${blogTitle}"?`)) {
      await deleteBlogMutation.mutateAsync(id);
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
            Author, edit, and publish expedition guides, cultural notes, and field stories.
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

      {/* Search Input */}
      <div className="max-w-md">
        <TextField
          placeholder="Filter articles by title, category, or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          clearable={Boolean(searchTerm)}
          onClear={() => setSearchTerm("")}
        />
      </div>

      {/* Modern UI Table Component */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[360px]">Article & Byline</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Reading Length</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={5} rows={5} />
            ) : filteredBlogs.length === 0 ? (
              <TableEmpty
                colSpan={5}
                icon={BookOpenText}
                title={searchTerm ? "No matching articles found" : "No articles written yet"}
                description={
                  searchTerm
                    ? `No articles matched "${searchTerm}". Try a different search keyword.`
                    : "Compose your first expedition field story or wilderness safety guide."
                }
                action={
                  !searchTerm ? (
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
              filteredBlogs.map((b) => (
                <TableRow key={b.id}>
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
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold"
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500 font-mono mt-0.5">
                          <span>/{b.slug}</span>
                          {b.author?.name && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                                <User className="h-2.5 w-2.5" />
                                <span>{b.author.name}</span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Category */}
                  <TableCell>
                    <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold capitalize bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                      {b.category.replace(/_/g, " ")}
                    </span>
                  </TableCell>

                  {/* Reading Length & Tags */}
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-700 dark:text-zinc-300">
                        <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <span>{b.readingTimeMinutes} min read</span>
                      </div>
                      {b.tags && b.tags.length > 0 && (
                        <div className="flex items-center gap-1">
                          {b.tags.slice(0, 2).map((t, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-mono text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.2 rounded"
                            >
                              #{t}
                            </span>
                          ))}
                          {b.tags.length > 2 && (
                            <span className="text-[10px] text-zinc-400 font-mono">
                              +{b.tags.length - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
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
                        onClick={() => handleDelete(b.id, b.title)}
                        title="Delete Article"
                        className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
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
