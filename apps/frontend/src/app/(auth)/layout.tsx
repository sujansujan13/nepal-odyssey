import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between selection:bg-amber-500 selection:text-zinc-950 transition-colors">
      {/* Responsive Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800/80 backdrop-blur-md sticky top-0 z-50 bg-white/80 dark:bg-zinc-950/80 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors group text-sm font-medium"
          >
            <div className="h-7 w-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 group-hover:border-zinc-400 dark:group-hover:border-zinc-700 flex items-center justify-center transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" />
            </div>
            <span className="hidden xs:inline sm:inline">Back to Home</span>
          </Link>

          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 dark:text-emerald-400 font-mono font-bold text-sm">
              EX
            </div>
            <span className="font-semibold tracking-tight text-zinc-900 dark:text-white text-sm sm:text-base">
              express-mongo-next-starter
            </span>
          </Link>

          {/* Theme Toggle in Header */}
          <div className="flex items-center">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Centered Content Area */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="w-full max-w-md my-auto">{children}</div>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800/60 py-6 text-center text-xs text-zinc-500 font-mono px-4">
        express-mongo-next-starter • Built for Modern Web Apps
      </footer>
    </div>
  );
}
