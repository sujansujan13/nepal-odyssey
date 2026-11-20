"use client";

import React from "react";
import Link from "next/link";
import { useBlogs } from "@/hooks/queries/use-travel";
import { BookOpen, Clock, ArrowRight } from "lucide-react";

export function LatestStories() {
  const { data, isLoading } = useBlogs({ limit: 3 });
  const blogs = data?.blogs || [];

  return (
    <section className="py-20 bg-zinc-50 dark:bg-zinc-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
              Himalayan Journal
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Field Notes & Guides
            </h2>
          </div>
          <Link
            href="/blog"
            className="group flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 transition-colors shrink-0"
          >
            <span>Read All Articles</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <Link
              key={blog.id}
              href={`/blog/${blog.slug}`}
              className="group flex flex-col bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 hover:shadow-xl transition-all duration-300"
            >
              <div className="relative h-48 overflow-hidden">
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
                  <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                    {blog.excerpt}
                  </p>
                </div>

                <div className="pt-4 mt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                  <div className="h-7 w-7 rounded-full overflow-hidden bg-zinc-200">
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
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
