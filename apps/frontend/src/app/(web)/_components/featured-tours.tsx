"use client";

import React from "react";
import Link from "next/link";
import { useTours } from "@/hooks/queries/use-travel";
import { Mountain, Clock, TrendingUp, ArrowRight } from "lucide-react";

export function FeaturedTours() {
  const { data, isLoading } = useTours({ isFeatured: true, limit: 4 });
  const tours = data?.tours || [];

  return (
    <section className="py-20 bg-zinc-50 dark:bg-zinc-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
              Curated Masterpieces
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Signature Expeditions
            </h2>
          </div>
          <Link
            href="/tours"
            className="group flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-700 transition-colors shrink-0"
          >
            <span>Explore All Expeditions</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800/60 animate-pulse" />
            ))}
          </div>
        )}

        {/* Tours Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tours.map((tour) => (
            <Link
              key={tour.id}
              href={`/tours/${tour.slug}`}
              className="group flex flex-col bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 hover:shadow-xl hover:border-amber-500/40 transition-all duration-300"
            >
              {/* Image & Altitude Pill */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={tour.coverImage}
                  alt={tour.title}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-zinc-950/70 backdrop-blur-md text-[11px] font-mono text-white flex items-center gap-1.5">
                  <TrendingUp className="h-3 w-3 text-amber-400" />
                  <span>{tour.maxAltitudeMeters.toLocaleString()}m</span>
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-bold uppercase tracking-wider">
                  {tour.difficulty}
                </div>
              </div>

              {/* Content */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 font-mono mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {tour.durationDays} Days
                    </span>
                    <span>•</span>
                    <span className="capitalize">{tour.activityType.replace("_", " ")}</span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                    {tour.title}
                  </h3>
                </div>

                <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <div>
                    <span className="block text-[11px] text-zinc-500 uppercase font-mono">From</span>
                    <span className="text-lg font-bold text-zinc-900 dark:text-white">
                      ${tour.basePriceUsd.toLocaleString()}{" "}
                      <span className="text-xs font-normal text-zinc-500">USD</span>
                    </span>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white group-hover:bg-amber-500 group-hover:text-zinc-950 transition-colors">
                    View
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
