"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  TextField,
  TextArea,
  SelectField,
  ToggleSwitch,
  MediaUpload,
  RichTextEditor,
  ListInput,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  SlugField,
  toast,
} from "@/components/ui";
import { useCreateBlog, useUpdateBlog } from "@/hooks/queries/use-travel";
import { ArrowLeft, Save, BookOpenText, User, Image, AlertCircle } from "lucide-react";
import type { IBlog } from "@starter/types";

interface BlogFormProps {
  initialData?: IBlog | null;
  isEdit?: boolean;
}

export function BlogForm({ initialData, isEdit = false }: BlogFormProps) {
  const router = useRouter();
  const createBlogMutation = useCreateBlog();
  const updateBlogMutation = useUpdateBlog();

  const [title, setTitle] = useState(initialData?.title || "");
  const [url, setUrl] = useState(initialData?.url || (initialData?.slug ? `/blog/${initialData.slug}` : ""));
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [category, setCategory] = useState(initialData?.category || "tips_and_safety");
  const [readingTimeMinutes, setReadingTimeMinutes] = useState(
    initialData?.readingTimeMinutes || 7,
  );
  const [isPublished, setIsPublished] = useState(initialData?.isPublished ?? true);
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false);
  const [coverImage, setCoverImage] = useState(
    initialData?.coverImage ||
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=1200",
  );
  const [excerpt, setExcerpt] = useState(
    initialData?.excerpt ||
      "A comprehensive guide written by senior Himalayan expedition leaders.",
  );
  const [content, setContent] = useState(
    initialData?.content ||
      "## Introduction\n\nHigh-altitude wilderness travel requires systematic acclimatization.",
  );
  const [tags, setTags] = useState<string[]>(
    initialData?.tags || ["himalayas", "trekking", "wilderness"],
  );
  const [authorName, setAuthorName] = useState(
    initialData?.author?.name || "Ang Dorjee Sherpa",
  );
  const [authorRole, setAuthorRole] = useState(
    initialData?.author?.role || "Senior Expedition Leader & WFR Medic",
  );
  const [authorAvatar, setAuthorAvatar] = useState(
    initialData?.author?.avatarUrl ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300",
  );

  // Auto-sync slug when url or title updates
  const handleUrlChange = (value: string) => {
    setUrl(value);
    const cleanPath = value.trim().split("?")[0].split("#")[0].replace(/\/+$/, "");
    const segments = cleanPath.split("/").filter(Boolean);
    const last = segments[segments.length - 1] || cleanPath;
    setSlug(last.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!url.trim()) {
      setSlug(value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
    }
  };

  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError("Article title is required.");
      return;
    }

    const payload = {
      title: title.trim(),
      url: url.trim() || undefined,
      slug: slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: category as any,
      readingTimeMinutes: Number(readingTimeMinutes),
      excerpt: excerpt.trim(),
      content,
      coverImage,
      isPublished,
      isFeatured,
      tags,
      author: {
        name: authorName.trim() || "Ang Dorjee Sherpa",
        role: authorRole.trim() || "Senior Expedition Leader",
        avatarUrl: authorAvatar.trim() || undefined,
      },
    };

    const promise =
      isEdit && initialData?.id
        ? updateBlogMutation.mutateAsync({ id: initialData.id, data: payload })
        : createBlogMutation.mutateAsync(payload);

    toast.promise(promise, {
      loading: isEdit ? "Updating article..." : "Publishing new article...",
      success: () => {
        router.push("/dashboard/blogs");
        return `Article "${title}" has been successfully ${isEdit ? "updated" : "published"}!`;
      },
      error: (err: any) => {
        const msg = err?.message || "Failed to save blog article.";
        setFormError(msg);
        return msg;
      },
    });
  };

  const isPending = createBlogMutation.isPending || updateBlogMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md py-4 border-b border-zinc-200 dark:border-zinc-800 -mx-4 px-4 sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/blogs"
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400 transition-colors"
            title="Back to Blogs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <span className="text-[10px] font-mono uppercase text-amber-500 font-bold">
              {isEdit ? "Update Article" : "Compose Journal Article"}
            </span>
            <h1 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
              {title || (isEdit ? "Edit Article" : "New Article")}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/blogs"
            className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{isPending ? "Saving..." : isEdit ? "Update Article" : "Publish Article"}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* 1. Article Metadata */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-500">
            <BookOpenText className="h-4 w-4" />
            <CardTitle>Article Metadata</CardTitle>
          </div>
          <CardDescription>Title, URL slug, editorial classification, and reading length.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Article Title"
              required
              placeholder="e.g. Essential Acclimatization Rules for 5,000m Passes"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
            />

            <TextField
              label="Public URL Path"
              placeholder="essential-acclimatization-rules"
              helperText="Enter path or leave blank to auto-generate from title"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
            />

            <SlugField value={slug} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SelectField
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              options={[
                { value: "tips_and_safety", label: "Tips & Safety" },
                { value: "gear_and_prep", label: "Gear & Prep" },
                { value: "culture_and_history", label: "Culture & History" },
                { value: "travel_guide", label: "Travel Guide" },
                { value: "expedition_stories", label: "Expedition Stories" },
              ]}
            />

            <TextField
              label="Estimated Reading Time"
              type="number"
              min={1}
              max={60}
              suffix="min read"
              value={readingTimeMinutes}
              onChange={(e) => setReadingTimeMinutes(Number(e.target.value))}
            />

            <div className="space-y-2 pt-2">
              <ToggleSwitch
                label="Published"
                description="Live on Himalayan Journal"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <ToggleSwitch
                label="Featured"
                description="Highlight on journal home"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
            </div>
          </div>

          <ListInput
            label="Tags & Keywords"
            description="Keywords for search indexing and related articles matching"
            placeholder="e.g. acclimatization, everest, gear"
            value={tags}
            onChange={setTags}
          />
        </CardContent>
      </Card>

      {/* 2. Author Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-blue-500">
            <User className="h-4 w-4" />
            <CardTitle>Author Byline</CardTitle>
          </div>
          <CardDescription>Author accreditation displayed at the top and bottom of the article.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField
            label="Author Full Name"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
          />

          <TextField
            label="Author Role / Title"
            required
            value={authorRole}
            onChange={(e) => setAuthorRole(e.target.value)}
          />

          <TextField
            label="Avatar Photo URL"
            value={authorAvatar}
            onChange={(e) => setAuthorAvatar(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* 3. Cover Media & Excerpt */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-violet-500">
            <Image className="h-4 w-4" />
            <CardTitle>Cover Visual & Abstract</CardTitle>
          </div>
          <CardDescription>Hero banner photograph and brief editorial excerpt.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MediaUpload
            label="Cover Photography"
            required
            configuration="hero"
            value={coverImage}
            onChange={(val) => setCoverImage(typeof val === "string" ? val : val[0] || "")}
          />

          <TextArea
            label="Article Excerpt (Abstract)"
            rows={3}
            showCount
            maxLength={300}
            required
            placeholder="A compelling 2-3 sentence overview that appears in search and card grids..."
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* 4. Rich-Text Body */}
      <Card>
        <CardHeader>
          <CardTitle>Article Body (Rich-Text Markdown)</CardTitle>
          <CardDescription>
            Use headers, callouts, lists, quotes, and imagery to craft the complete guide.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RichTextEditor
            label="Full Article Body"
            value={content}
            onChange={setContent}
          />
        </CardContent>
      </Card>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <Link
          href="/dashboard/blogs"
          className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
        >
          &larr; Return to Articles
        </Link>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-sm disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{isPending ? "Saving..." : isEdit ? "Update Article" : "Publish Article"}</span>
        </button>
      </div>
    </form>
  );
}
