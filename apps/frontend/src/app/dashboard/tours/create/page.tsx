"use client";

import React, { Suspense } from "react";
import { TourForm } from "../_components/tour-form";

export default function CreateTourPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        </div>
      }
    >
      <TourForm />
    </Suspense>
  );
}
