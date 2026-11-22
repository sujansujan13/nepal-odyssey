"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useTours, useDeleteTour } from "@/hooks/queries/use-travel";
import { TextField } from "@/components/ui";
import {
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
  TableSkeleton,
} from "@/components/ui/table";
import {
  Plus,
  Search,
  Clock,
  Trash2,
  Edit3,
  ExternalLink,
  Compass,
  Mountain,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

function getDifficultyBadge(difficulty: string) {
  switch (difficulty) {
    case "easy":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
    case "moderate":
      return "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20";
    case "challenging":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20";
    case "strenuous":
      return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
    case "extreme":
      return "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20";
    default:
      return "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700";
  }
}

function ToursDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: toursData, isLoading } = useTours({ limit: 100 });
  const deleteTourMutation = useDeleteTour();

  const tours = toursData?.tours || [];

  const filteredTours = tours.filter((t) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const titleMatch = t.title.toLowerCase().includes(term);
    const slugMatch = t.slug.toLowerCase().includes(term);
    const activityMatch = t.activityType.toLowerCase().includes(term);
    return titleMatch || slugMatch || activityMatch;
  });

  const handleDelete = async (id: string, tourTitle: string) => {
    if (confirm(`Are you sure you want to delete "${tourTitle}"?`)) {
      await deleteTourMutation.mutateAsync(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-serif">
            Tours
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Manage itineraries, pricing, elevation profiles, and catalog publication.
          </p>
        </div>

        <Link
          href="/dashboard/tours/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add Tour</span>
        </Link>
      </div>

      {/* Search Filter */}
      <div className="max-w-md">
        <TextField
          placeholder="Filter tours by title or activity..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          clearable={Boolean(searchTerm)}
          onClear={() => setSearchTerm("")}
        />
      </div>

      {/* Modern UI Table Component */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[340px]">Tour Dossier</TableHead>
              <TableHead>Grade & Style</TableHead>
              <TableHead>Duration & Alt</TableHead>
              <TableHead>Base Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={6} rows={5} />
            ) : filteredTours.length === 0 ? (
              <TableEmpty
                colSpan={6}
                icon={Compass}
                title={searchTerm ? "No matching tours found" : "No tours published yet"}
                description={
                  searchTerm
                    ? `No tours matched your query "${searchTerm}". Try a different term or clear the filter.`
                    : "Create your first Himalayan expedition tour to populate the public catalog."
                }
                action={
                  !searchTerm ? (
                    <Link
                      href="/dashboard/tours/create"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-xs hover:bg-amber-400 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Create Tour</span>
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              filteredTours.map((t) => (
                <TableRow key={t.id}>
                  {/* Tour Dossier & Thumbnail */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-800">
                        <img
                          src={t.coverImage}
                          alt={t.title}
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/dashboard/tours/${t.id}/edit`}
                            className="font-semibold text-zinc-900 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors line-clamp-1"
                          >
                            {t.title}
                          </Link>
                          {t.isFeatured && (
                            <span
                              title="Featured Flagship Tour"
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold"
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 truncate">
                          /{t.slug}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Difficulty & Activity Style */}
                  <TableCell>
                    <div className="space-y-1">
                      <span
                        className={cn(
                          "inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border",
                          getDifficultyBadge(t.difficulty),
                        )}
                      >
                        {t.difficulty}
                      </span>
                      <div className="text-[11px] font-mono text-zinc-500 capitalize">
                        {t.activityType.replace("_", " ")}
                      </div>
                    </div>
                  </TableCell>

                  {/* Duration & Max Elevation */}
                  <TableCell>
                    <div className="space-y-0.5 font-mono text-xs">
                      <div className="flex items-center gap-1.5 text-zinc-800 dark:text-zinc-200 font-medium">
                        <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                        <span>{t.durationDays} Days</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                        <Mountain className="h-3 w-3 text-zinc-400 shrink-0" />
                        <span>{t.maxAltitudeMeters.toLocaleString()}m</span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Pricing */}
                  <TableCell>
                    <div className="font-mono">
                      <span className="font-bold text-sm text-zinc-900 dark:text-white">
                        ${t.basePriceUsd?.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-zinc-500 ml-1">USD</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 font-mono">
                      {t.startingPoint || "Kathmandu"}
                    </div>
                  </TableCell>

                  {/* Publication Status */}
                  <TableCell>
                    {t.isPublished ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                        <span>Published</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                        <span>Draft</span>
                      </span>
                    )}
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/tours/${t.slug}`}
                        target="_blank"
                        title="View Public Dossier"
                        className="p-2 rounded-lg text-zinc-400 hover:text-amber-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/dashboard/tours/${t.id}/edit`}
                        title="Edit Tour"
                        className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(t.id, t.title)}
                        title="Delete Tour"
                        className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}

export default function ToursDashboardPage() {
  return (
    <Suspense fallback={<div className="h-96 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />}>
      <ToursDashboardContent />
    </Suspense>
  );
}
