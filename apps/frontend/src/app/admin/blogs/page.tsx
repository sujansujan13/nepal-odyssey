"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import {
  useBlogs,
  useCreateBlog,
  useUpdateBlog,
  useDeleteBlog,
} from "@/hooks/queries/use-travel";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import {
  Plus,
  BookOpenText,
  Clock,
  Trash2,
  Edit3,
  X,
  ExternalLink,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { IBlog } from "@starter/types";

function BlogsAdminContent() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<IBlog | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("tips_and_safety");
  const [readingTimeMinutes, setReadingTimeMinutes] = useState(7);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const { data, isLoading } = useBlogs({ limit: 100 });
  const createBlogMutation = useCreateBlog();
  const updateBlogMutation = useUpdateBlog();
  const deleteBlogMutation = useDeleteBlog();

  const blogs = data?.blogs || [];

  const handleOpenCreate = () => {
    setEditingBlog(null);
    setTitle("");
    setSlug("");
    setCategory("tips_and_safety");
    setReadingTimeMinutes(7);
    setExcerpt("A comprehensive guide written by senior Himalayan expedition leaders.");
    setContent("## Introduction\n\nHigh-altitude wilderness travel requires systematic acclimatization.");
    setCoverImage("https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200");
    setIsPublished(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (blog: IBlog) => {
    setEditingBlog(blog);
    setTitle(blog.title);
    setSlug(blog.slug);
    setCategory(blog.category);
    setReadingTimeMinutes(blog.readingTimeMinutes);
    setExcerpt(blog.excerpt);
    setContent(blog.content);
    setCoverImage(blog.coverImage);
    setIsPublished(blog.isPublished);
    setIsModalOpen(true);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: category as any,
      readingTimeMinutes: Number(readingTimeMinutes),
      excerpt,
      content,
      coverImage,
      isPublished,
      tags: ["himalayas", "trekking", "wilderness"],
      author: {
        name: "Ang Dorjee Sherpa",
        role: "Senior Expedition Leader & WFR Medic",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300",
      },
    };

    try {
      if (editingBlog) {
        await updateBlogMutation.mutateAsync({ id: editingBlog.id, data: payload });
      } else {
        await createBlogMutation.mutateAsync(payload);
      }
      setIsModalOpen(false);
    } catch {
      // Handled by mutation error
    }
  };

  const handleDelete = async (id: string, blogTitle: string) => {
    if (confirm(`Are you sure you want to delete "${blogTitle}"?`)) {
      await deleteBlogMutation.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title & CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-amber-500 font-bold mb-1">
            Himalayan Journal CMS
          </div>
          <h1 className="font-serif text-3xl font-bold text-zinc-900 dark:text-white">
            Field Stories & Guides
          </h1>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-md shadow-amber-500/20"
        >
          <Plus className="h-4 w-4" />
          <span>Write Story</span>
        </button>
      </div>

      {/* Blogs Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm">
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
              {blogs.map((b) => (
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
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(b)}
                        title="Edit Article"
                        className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Write / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-6">
              <span className="text-xs font-mono uppercase text-amber-500 font-bold">
                {editingBlog ? "Edit Article" : "Compose Field Story"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                {editingBlog ? editingBlog.title : "New Journal Entry"}
              </h2>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    placeholder="auto-generated-from-title"
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm capitalize"
                  >
                    <option value="tips_and_safety">Tips & Safety</option>
                    <option value="gear_and_prep">Gear & Prep</option>
                    <option value="culture_and_history">Culture & History</option>
                    <option value="travel_guide">Travel Guide</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Reading Time (Mins)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={readingTimeMinutes}
                    onChange={(e) => setReadingTimeMinutes(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                    Status
                  </label>
                  <select
                    value={isPublished ? "published" : "draft"}
                    onChange={(e) => setIsPublished(e.target.value === "published")}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  required
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-500 mb-1">
                  Excerpt
                </label>
                <textarea
                  rows={2}
                  required
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm"
                />
              </div>

              {/* Rich-Text Editor Component */}
              <RichTextEditor
                label="Article Body (Rich-Text Markdown)"
                value={content}
                onChange={setContent}
              />

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createBlogMutation.isPending || updateBlogMutation.isPending}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 disabled:opacity-50"
                >
                  {createBlogMutation.isPending || updateBlogMutation.isPending
                    ? "Saving..."
                    : "Publish Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BlogsAdminPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <BlogsAdminContent />
    </Suspense>
  );
}
