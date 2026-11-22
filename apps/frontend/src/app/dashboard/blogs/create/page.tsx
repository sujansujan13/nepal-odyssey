"use client";

import React, { Suspense } from "react";
import { BlogForm } from "../_components/blog-form";

export default function CreateBlogPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        </div>
      }
    >
      <BlogForm />
    </Suspense>
  );
}
