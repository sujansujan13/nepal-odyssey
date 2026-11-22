"use client";

import React, { Suspense, use } from "react";
import { useTourById } from "@/hooks/queries/use-travel";
import { TourForm } from "../../_components/tour-form";
import { AlertCircle } from "lucide-react";
import Link from "next/link";

interface EditTourPageProps {
  params: Promise<{ id: string }>;
}

function EditTourContent({ params }: EditTourPageProps) {
  const { id } = use(params);
  const { data: tour, isLoading, error } = useTourById(id);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
        <div className="h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      </div>
    );
  }

  if (error || !tour) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center space-y-4">
        <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
        <h2 className="font-serif text-lg font-bold text-zinc-900 dark:text-white">
          Tour Not Found
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          The requested tour could not be loaded or may have been deleted.
        </p>
        <Link
          href="/dashboard/tours"
          className="inline-block px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors"
        >
          Return to Tours
        </Link>
      </div>
    );
  }

  return <TourForm initialData={tour} isEdit />;
}

export default function EditTourPage({ params }: EditTourPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        </div>
      }
    >
      <EditTourContent params={params} />
    </Suspense>
  );
}
