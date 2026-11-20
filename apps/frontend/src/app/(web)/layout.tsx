import React, { Suspense } from "react";
import { PublicHeader } from "./_components/public-header";
import { PublicFooter } from "./_components/public-footer";

/**
 * WebLayout Component
 * 
 * Shared layout for all public / marketing routes in the (web) route group.
 * Ensures that the landing page (and any future public pages such as /about,
 * /features, /pricing) consistently render the PublicHeader and PublicFooter.
 */
export default function WebLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between selection:bg-amber-500 selection:text-black transition-colors">
      <Suspense fallback={<div className="h-20 border-b border-zinc-200 dark:border-zinc-800" />}>
        <PublicHeader />
      </Suspense>
      <div className="flex-1 flex flex-col">{children}</div>
      <PublicFooter />
    </div>
  );
}
