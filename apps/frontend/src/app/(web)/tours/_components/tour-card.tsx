import React from "react";
import Link from "next/link";
import type { ITour } from "@starter/types";
import { Clock, TrendingUp, Compass, ArrowRight } from "lucide-react";
import { stripHtml } from "@/components/ui";

interface TourCardProps {
  tour: ITour;
}

export function TourCard({ tour }: TourCardProps) {
  const difficultyColors: Record<string, string> = {
    easy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    moderate: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
    challenging: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    strenuous: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30",
    extreme: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30",
  };

  const badgeClass =
    difficultyColors[tour.difficulty] || "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";

  return (
    <div className="group flex flex-col bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 hover:shadow-xl hover:border-amber-500/40 transition-all duration-300">
      {/* Cover Image & Badges */}
      <Link href={`/tours/${tour.slug}`} className="relative h-60 overflow-hidden block">
        <img
          src={tour.coverImage}
          alt={tour.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-zinc-950/75 backdrop-blur-md text-[11px] font-mono text-white flex items-center gap-1.5">
          <TrendingUp className="h-3 w-3 text-amber-400" />
          <span>{tour.maxAltitudeMeters.toLocaleString()}m</span>
        </div>
        <div
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${badgeClass}`}
        >
          {tour.difficulty}
        </div>
      </Link>

      {/* Details */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-2.5">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {tour.durationDays} Days
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 capitalize">
              <Compass className="h-3.5 w-3.5" />
              {tour.activityType.replace("_", " ")}
            </span>
          </div>

          <Link href={`/tours/${tour.slug}`}>
            <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
              {tour.title}
            </h3>
          </Link>

          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2.5 line-clamp-2 leading-relaxed">
            {stripHtml(tour.overview)}
          </p>

          {/* Highlights Pills */}
          {tour.highlights && tour.highlights.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {tour.highlights.slice(0, 2).map((h, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[11px] truncate max-w-[200px]"
                >
                  {stripHtml(h)}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Pricing & CTA */}
        <div className="pt-5 mt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="block text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
              Starting from
            </span>
            <span className="text-xl font-bold text-zinc-900 dark:text-white">
              ${tour.basePriceUsd.toLocaleString()}{" "}
              <span className="text-xs font-normal text-zinc-500">USD</span>
            </span>
          </div>

          <Link
            href={`/tours/${tour.slug}`}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-semibold group-hover:bg-amber-500 group-hover:text-zinc-950 transition-colors"
          >
            <span>View Expedition</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
