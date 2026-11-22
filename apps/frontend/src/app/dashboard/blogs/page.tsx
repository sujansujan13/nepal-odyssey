"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useBlogs, useDeleteBlog } from "@/hooks/queries/use-travel";
import { TextField } from "@/components/ui";
import {
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Search,
} from "lucide-react";

function BlogsDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data, isLoading } = useBlogs({ limit: 100 });
  const deleteBlogMutation = useDeleteBlog();

  const blogs = data?.blogs || [];

  const filteredBlogs = blogs.filter((b) =>
    b.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
          placeholder="Filter blogs by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          clearable={Boolean(searchTerm)}
          onClear={() => setSearchTerm("")}
        />
      </div>

      {/* Blogs Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Article</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Reading Time</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
              {filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-zinc-500 font-mono">
                    No articles found.
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((b) => (
                  <tr key={b.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.coverImage}
                          alt={b.title}
                          className="h-10 w-14 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-white line-clamp-1">
                            {b.title}
                          </div>
                          <div className="font-mono text-[10px] text-zinc-400">/{b.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 capitalize font-mono text-amber-500">
                      {b.category.replace("_", " ")}
                    </td>
                    <td className="py-4 px-4 font-mono text-zinc-600 dark:text-zinc-400">
                      {b.readingTimeMinutes} min read
                    </td>
                    <td className="py-4 px-4">
                      {b.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="h-3 w-3" /> Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          <XCircle className="h-3 w-3" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/blog/${b.slug}`}
                          target="_blank"
                          title="View Public Article"
                          className="p-1.5 text-zinc-400 hover:text-amber-500 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/dashboard/blogs/${b.id}/edit`}
                          title="Edit Article"
                          className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(b.id, b.title)}
                          title="Delete Article"
                          className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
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
