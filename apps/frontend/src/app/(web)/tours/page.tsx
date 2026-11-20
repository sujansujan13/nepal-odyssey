"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTours } from "@/hooks/queries/use-travel";
import { TourCard } from "./_components/tour-card";
import { TourFilters } from "./_components/tour-filters";
import type { ITourFilterQuery } from "@starter/types";
import { Mountain, Compass } from "lucide-react";

function ToursCatalogContent() {
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<ITourFilterQuery>({
    destination: searchParams.get("destination") || undefined,
    search: searchParams.get("search") || undefined,
    activity: (searchParams.get("activity") as any) || undefined,
    difficulty: (searchParams.get("difficulty") as any) || undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    sort: (searchParams.get("sort") as any) || "newest",
    page: 1,
    limit: 12,
  });

  const { data, isLoading } = useTours(filters);
  const tours = data?.tours || [];
  const total = data?.total || 0;

  const handleFilterChange = (updated: Partial<ITourFilterQuery>) => {
    setFilters((prev) => ({ ...prev, ...updated, page: 1 }));
  };

  const handleReset = () => {
    setFilters({ page: 1, limit: 12, sort: "newest" });
  };

  return (
    <div className="py-12 bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Page Banner */}
        <div className="mb-10">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
            The Complete Portfolio
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Himalayan Expeditions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Filter our catalog by mountain range, physical challenge, elevation, and duration.
          </p>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <TourFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleReset}
            />
          </div>

          {/* Tours Grid */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6 text-xs font-mono text-zinc-500">
              <span>Showing {tours.length} of {total} Expeditions</span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800/60 animate-pulse" />
                ))}
              </div>
            ) : tours.length === 0 ? (
              <div className="text-center py-24 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8">
                <Compass className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
                <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-white">
                  No Expeditions Matched Your Criteria
                </h3>
                <p className="text-sm text-zinc-500 mt-2 max-w-md mx-auto">
                  Try broadening your price range, clearing filters, or requesting a custom itinerary.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tours.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ToursPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center">
          <div className="h-8 w-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin mx-auto" />
        </div>
      }
    >
      <ToursCatalogContent />
    </Suspense>
  );
}
