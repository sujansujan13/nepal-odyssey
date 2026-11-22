"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useTours, useDeleteTour } from "@/hooks/queries/use-travel";
import { TextField } from "@/components/ui";
import {
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Edit3,
  ExternalLink,
} from "lucide-react";

function ToursDashboardContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: toursData, isLoading } = useTours({ limit: 100 });
  const deleteTourMutation = useDeleteTour();

  const tours = toursData?.tours || [];

  const filteredTours = tours.filter((t) =>
    t.title.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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

      {/* Search Input */}
      <div className="max-w-md">
        <TextField
          placeholder="Filter tours by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          clearable={Boolean(searchTerm)}
          onClear={() => setSearchTerm("")}
        />
      </div>

      {/* Tours Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/80 border-b border-zinc-200 dark:border-zinc-800 font-mono text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Tour</th>
                <th className="py-3.5 px-4">Grade & Style</th>
                <th className="py-3.5 px-4">Duration & Alt</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
              {filteredTours.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500 font-mono">
                    No tours found.
                  </td>
                </tr>
              ) : (
                filteredTours.map((t) => (
                  <tr key={t.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={t.coverImage}
                          alt={t.title}
                          className="h-10 w-14 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-white line-clamp-1">
                            {t.title}
                          </div>
                          <div className="font-mono text-[10px] text-zinc-400">/{t.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 capitalize">
                      <span className="text-zinc-700 dark:text-zinc-300 block">{t.difficulty}</span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {t.activityType.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono">
                      <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                        <Clock className="h-3 w-3 text-amber-500" />
                        <span>{t.durationDays} Days</span>
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        Max {t.maxAltitudeMeters.toLocaleString()}m
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-zinc-900 dark:text-white">
                      ${t.basePriceUsd?.toLocaleString()} USD
                    </td>
                    <td className="py-4 px-4">
                      {t.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="h-3 w-3" /> Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          <XCircle className="h-3 w-3" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/tours/${t.slug}`}
                          target="_blank"
                          title="View on site"
                          className="p-1.5 text-zinc-400 hover:text-amber-500 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/dashboard/tours/${t.id}/edit`}
                          title="Edit Tour"
                          className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(t.id, t.title)}
                          title="Delete"
                          className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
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
