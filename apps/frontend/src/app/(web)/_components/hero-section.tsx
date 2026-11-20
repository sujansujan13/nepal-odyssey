import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * HeroSection Component
 * 
 * Main showcase area of the public landing page.
 * Highlights the platform value proposition, tech stack badge, and key call-to-actions.
 */
export function HeroSection() {
  return (
    <section className="flex flex-col items-center text-center">
      {/* Platform Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 font-mono mb-6">
        <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
        Production-Graded MERN + Next.js Starter
      </div>

      {/* Primary Headline */}
      <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-zinc-900 dark:text-white max-w-3xl leading-[1.15]">
        Secure Authentication &amp; Session Infrastructure
      </h1>

      {/* Subheading / Abstract */}
      <p className="mt-6 text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
        Production-ready full-stack authentication boilerplate. Powered by
        Express 5, MongoDB, Next.js App Router, JWT in-memory + HTTP-only
        cookie rotation, and multi-device session management.
      </p>

      {/* CTA Buttons */}
      <div className="mt-10 flex flex-wrap gap-4 justify-center">
        <Link
          href="/register"
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-zinc-950 font-semibold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
        >
          Explore Auth Flow <ArrowRight className="h-4 w-4" />
        </Link>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-colors shadow-xs"
        >
          Starter Documentation
        </a>
      </div>
    </section>
  );
}
