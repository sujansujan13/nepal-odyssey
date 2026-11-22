"use client";

import React, { Suspense, use } from "react";
import { useDestinationById } from "@/hooks/queries/use-travel";
import { DestinationForm } from "../../_components/destination-form";
import { AlertCircle } from "lucide-react";
import Link from "next/link";

interface EditDestinationPageProps {
  params: Promise<{ id: string }>;
}

function EditDestinationContent({ params }: EditDestinationPageProps) {
  const { id } = use(params);
  const { data: destination, isLoading, error } = useDestinationById(id);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
        <div className="h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center space-y-4">
        <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
        <h2 className="font-serif text-lg font-bold text-zinc-900 dark:text-white">
          Destination Not Found
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          The requested destination could not be loaded or may have been deleted.
        </p>
        <Link
          href="/dashboard/destinations"
          className="inline-block px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors"
        >
          Return to Destinations
        </Link>
      </div>
    );
  }

  return <DestinationForm initialData={destination} isEdit />;
}

export default function EditDestinationPage({ params }: EditDestinationPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        </div>
      }
    >
      <EditDestinationContent params={params} />
    </Suspense>
  );
}
