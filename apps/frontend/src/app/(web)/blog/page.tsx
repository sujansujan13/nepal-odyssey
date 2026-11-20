"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useBlogs } from "@/hooks/queries/use-travel";
import { Clock, BookOpen, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "all", label: "All Stories" },
  { id: "tips_and_safety", label: "Altitude & Safety" },
  { id: "gear_and_prep", label: "Gear & Packing" },
  { id: "travel_guide", label: "Seasons & Guides" },
];

export default function BlogIndexPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categoryParam = selectedCategory === "all" ? undefined : selectedCategory;
  const { data, isLoading } = useBlogs({ category: categoryParam });
  const blogs = data?.blogs || [];

  return (
    <div className="py-16 bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Banner */}
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
            The Himalayan Journal
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Expedition Knowledge & Field Notes
          </h1>
          <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Acclimatization science, wilderness survival, packing lists, and cultural essays written by our
            Sherpa expedition leaders and mountain medics.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pb-8 mb-8 border-b border-zinc-200 dark:border-zinc-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-mono tracking-wider transition-all",
                selectedCategory === cat.id
                  ? "bg-amber-500 text-zinc-950 font-bold shadow-md shadow-amber-500/20"
                  : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white",
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8">
            <BookOpen className="h-10 w-10 text-zinc-400 mx-auto mb-3" />
            <p className="text-sm text-zinc-500">No articles in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <Link
                key={blog.id}
                href={`/blog/${blog.slug}`}
                className="group flex flex-col bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 hover:shadow-xl hover:border-amber-500/40 transition-all duration-300"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={blog.coverImage}
                    alt={blog.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-zinc-950/70 backdrop-blur-md text-[10px] font-mono text-amber-400 font-semibold uppercase tracking-wider">
                    {blog.category.replace("_", " ")}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono mb-2">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{blog.readingTimeMinutes} min read</span>
                    </div>

                    <h2 className="font-serif text-xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                      {blog.title}
                    </h2>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2.5 line-clamp-3 leading-relaxed">
                      {blog.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 mt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full overflow-hidden bg-zinc-200 shrink-0">
                      {blog.author?.avatarUrl && (
                        <img
                          src={blog.author.avatarUrl}
                          alt={blog.author.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="text-xs">
                      <div className="font-semibold text-zinc-900 dark:text-white">
                        {blog.author?.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate max-w-[200px]">
                        {blog.author?.role}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
