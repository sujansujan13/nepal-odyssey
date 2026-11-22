"use client";

import React, { Suspense } from "react";
import { DestinationForm } from "../_components/destination-form";

export default function CreateDestinationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
          <div className="h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900" />
        </div>
      }
    >
      <DestinationForm />
    </Suspense>
  );
}
