"use client";

import React from "react";
import { Filter, RotateCcw } from "lucide-react";
import type { ITourFilterQuery } from "@starter/types";

interface TourFiltersProps {
  filters: ITourFilterQuery;
  onFilterChange: (newFilters: Partial<ITourFilterQuery>) => void;
  onReset: () => void;
}

export function TourFilters({ filters, onFilterChange, onReset }: TourFiltersProps) {
  return (
    <aside className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 font-serif text-lg font-bold text-zinc-900 dark:text-white">
          <Filter className="h-4 w-4 text-amber-500" />
          <span>Filter Expeditions</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-mono text-zinc-500 hover:text-amber-500 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
        {/* Search Input */}
        <div>
          <label htmlFor="filter-search" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
            Search Keyword
          </label>
          <input
            id="filter-search"
            type="text"
            placeholder="e.g. Everest, Circuit..."
            value={filters.search || ""}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        {/* Region */}
        <div>
          <label htmlFor="filter-destination" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
            Region / Destination
          </label>
          <select
            id="filter-destination"
            value={filters.destination || ""}
            onChange={(e) => onFilterChange({ destination: e.target.value || undefined })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="">All Regions</option>
            <option value="everest-region">Everest Region (Khumbu)</option>
            <option value="annapurna-region">Annapurna Sanctuary</option>
            <option value="upper-mustang">Upper Mustang</option>
            <option value="langtang-valley">Langtang Valley</option>
            <option value="paro-punakha-bhutan">Bhutan Valleys</option>
          </select>
        </div>

        {/* Activity Type */}
        <div>
          <label htmlFor="filter-activity" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
            Activity Type
          </label>
          <select
            id="filter-activity"
            value={filters.activity || ""}
            onChange={(e) => onFilterChange({ activity: (e.target.value as any) || undefined })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="">All Activities</option>
            <option value="trekking">Trekking</option>
            <option value="peak_climbing">Peak Climbing</option>
            <option value="cultural_tour">Cultural Tour</option>
            <option value="helicopter_tour">Helicopter Tour</option>
          </select>
        </div>

        {/* Difficulty Level */}
        <div>
          <label htmlFor="filter-difficulty" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
            Difficulty Level
          </label>
          <select
            id="filter-difficulty"
            value={filters.difficulty || ""}
            onChange={(e) => onFilterChange({ difficulty: (e.target.value as any) || undefined })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="challenging">Challenging</option>
            <option value="strenuous">Strenuous</option>
            <option value="extreme">Extreme</option>
          </select>
        </div>

        {/* Max Budget */}
        <div>
          <div className="flex justify-between items-center text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
            <label htmlFor="filter-maxprice">Max Price (USD)</label>
            <span className="text-zinc-900 dark:text-white font-bold">
              ${filters.maxPrice ? filters.maxPrice.toLocaleString() : "4,000"}
            </span>
          </div>
          <input
            id="filter-maxprice"
            type="range"
            min={1000}
            max={4000}
            step={250}
            value={filters.maxPrice || 4000}
            onChange={(e) => onFilterChange({ maxPrice: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Sort Order */}
        <div>
          <label htmlFor="filter-sort" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-1.5">
            Sort By
          </label>
          <select
            id="filter-sort"
            value={filters.sort || "newest"}
            onChange={(e) => onFilterChange({ sort: e.target.value as any })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          >
            <option value="newest">Featured / Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="duration_asc">Duration: Short to Long</option>
            <option value="duration_desc">Duration: Long to Short</option>
            <option value="altitude_desc">Altitude: Highest First</option>
          </select>
        </div>
      </form>
    </aside>
  );
}
