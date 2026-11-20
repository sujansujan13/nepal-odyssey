"use client";

import React, { use, Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useBlog } from "@/hooks/queries/use-travel";
import { TourCard } from "@/app/(web)/tours/_components/tour-card";
import { Clock, ArrowLeft, ArrowRight, Compass } from "lucide-react";

interface BlogPageProps {
  params: Promise<{ slug: string }>;
}

function BlogDetailContent({ params }: BlogPageProps) {
  const { slug } = use(params);
  const { data: blog, isLoading, isError } = useBlog(slug);

  if (isLoading) {
    return (
      <div className="py-24 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="h-96 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg" />
          <div className="h-32 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !blog) {
    notFound();
  }

  const relatedTours = (blog as any).relatedTourIds || [];
  const relatedArticles = blog.relatedArticles || [];

  return (
    <article className="bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors pb-24">
      {/* Article Header */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-12">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-500 hover:text-amber-500 transition-colors mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Journal</span>
        </Link>

        <div className="flex items-center gap-3 text-xs font-mono text-zinc-500 mb-4">
          <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider">
            {blog.category.replace("_", " ")}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {blog.readingTimeMinutes} min read
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.15]">
          {blog.title}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed italic">
          {blog.excerpt}
        </p>

        {/* Author Metadata */}
        <div className="flex items-center gap-3.5 mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <div className="h-11 w-11 rounded-full overflow-hidden bg-zinc-200 shrink-0">
            {blog.author?.avatarUrl && (
              <img
                src={blog.author.avatarUrl}
                alt={blog.author.name}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div>
            <div className="font-semibold text-sm text-zinc-900 dark:text-white">
              {blog.author?.name}
            </div>
            <div className="text-xs text-zinc-500">{blog.author?.role}</div>
          </div>
        </div>
      </div>

      {/* Featured Cover Image */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 my-10">
        <div className="relative h-[480px] rounded-3xl overflow-hidden shadow-2xl">
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      {/* Article Body */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="prose prose-zinc dark:prose-invert prose-lg max-w-none prose-headings:font-serif prose-headings:font-bold prose-headings:tracking-tight prose-a:text-amber-500 whitespace-pre-line leading-relaxed">
          {blog.content}
        </div>

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800">
            <span className="text-xs font-mono text-zinc-500 uppercase">Tags:</span>
            {blog.tags.map((t, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs font-mono text-zinc-600 dark:text-zinc-300"
              >
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Cross-Linked Featured Expeditions */}
        {relatedTours && relatedTours.length > 0 && (
          <div className="mt-16 p-8 rounded-3xl bg-amber-500/5 border border-amber-500/20 shadow-sm">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-xs uppercase font-bold mb-2">
              <Compass className="h-4 w-4" />
              <span>Recommended Expedition</span>
            </div>
            <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mb-6">
              Experience This Trail in Person
            </h3>

            <div className="grid grid-cols-1 gap-6">
              {relatedTours.map((t: any) => (
                <div
                  key={t.id || t._id}
                  className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                >
                  <img
                    src={t.coverImage}
                    alt={t.title}
                    className="w-full sm:w-40 h-28 object-cover rounded-xl shrink-0"
                  />
                  <div className="flex-1">
                    <span className="text-xs font-mono text-zinc-500">
                      {t.durationDays} Days • Max {t.maxAltitudeMeters}m
                    </span>
                    <h4 className="font-serif text-lg font-bold text-zinc-900 dark:text-white mt-1">
                      {t.title}
                    </h4>
                    <span className="text-sm font-bold text-amber-500 block mt-1">
                      From ${t.basePriceUsd} USD
                    </span>
                  </div>
                  <Link
                    href={`/tours/${t.slug}`}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs shrink-0 hover:bg-amber-400"
                  >
                    View Tour
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="mt-20 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mb-6">
              More From The Journal
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedArticles.map((ra) => (
                <Link
                  key={ra.id}
                  href={`/blog/${ra.slug}`}
                  className="group p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-amber-500 transition-colors"
                >
                  <h4 className="font-serif font-bold text-zinc-900 dark:text-white group-hover:text-amber-500 transition-colors">
                    {ra.title}
                  </h4>
                  <p className="text-xs text-zinc-500 mt-2 line-clamp-2">{ra.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function BlogDetailPage({ params }: BlogPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 max-w-4xl mx-auto px-4 sm:px-6">
          <div className="h-96 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
          <div className="space-y-4">
            <div className="h-10 w-3/4 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg" />
            <div className="h-32 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
          </div>
        </div>
      }
    >
      <BlogDetailContent params={params} />
    </Suspense>
  );
}
