"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import {
  useBlogs,
  useCreateBlog,
  useUpdateBlog,
  useDeleteBlog,
} from "@/hooks/queries/use-travel";
import {
  TextField,
  TextArea,
  SelectField,
  ToggleSwitch,
  MediaUpload,
  RichTextEditor,
} from "@/components/ui";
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
  Search,
} from "lucide-react";
import type { IBlog } from "@starter/types";

function BlogsDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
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

  const filteredBlogs = blogs.filter((b) =>
    b.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" />
          <span>Write Blog</span>
        </button>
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
                ))
              )}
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
                {editingBlog ? "Edit Article" : "Compose Story"}
              </span>
              <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                {editingBlog ? editingBlog.title : "New Blog Entry"}
              </h2>
            </div>

            <form onSubmit={handleSaveBlog} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  label="Article Title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <TextField
                  label="Slug"
                  prefix="/"
                  placeholder="auto-generated"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SelectField
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={[
                    { value: "tips_and_safety", label: "Tips & Safety" },
                    { value: "gear_and_prep", label: "Gear & Prep" },
                    { value: "culture_and_history", label: "Culture & History" },
                    { value: "travel_guide", label: "Travel Guide" },
                  ]}
                />

                <TextField
                  label="Reading Time"
                  type="number"
                  min={1}
                  suffix="min"
                  value={readingTimeMinutes}
                  onChange={(e) => setReadingTimeMinutes(Number(e.target.value))}
                />

                <div className="pt-6">
                  <ToggleSwitch
                    label="Published"
                    description="Visible on journal"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                </div>
              </div>

              <MediaUpload
                label="Cover Image"
                required
                configuration="hero"
                value={coverImage}
                onChange={(val) => setCoverImage(typeof val === "string" ? val : val[0] || "")}
              />

              <TextArea
                label="Excerpt"
                rows={2}
                showCount
                maxLength={300}
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
              />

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
                    : "Save Blog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
