"use client";

import React, { use, Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useDestination } from "@/hooks/queries/use-travel";
import { TourCard } from "@/app/(web)/tours/_components/tour-card";
import { RichTextRenderer } from "@/components/ui";
import { MapPin, Shield, Calendar, ArrowRight } from "lucide-react";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

function DestinationDetailContent({ params }: DestinationPageProps) {
  const { slug } = use(params);
  const { data: destination, isLoading, isError } = useDestination(slug);

  if (isLoading) {
    return (
      <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-96 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
      </div>
    );
  }

  if (isError || !destination) {
    notFound();
  }

  const tours = destination.tours || [];

  return (
    <div className="bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors pb-24">
      {/* Hero Visual */}
      <div className="relative h-[55vh] min-h-[400px] bg-zinc-950 overflow-hidden">
        <img
          src={destination.heroImage}
          alt={destination.name}
          className="w-full h-full object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 pb-12 flex flex-col justify-end text-white">
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 mb-2">
            <Link href="/destinations" className="hover:text-amber-400 transition-colors">
              Destinations
            </Link>
            <span>/</span>
            <span>Region</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl">
            {destination.name}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-zinc-300 max-w-2xl line-clamp-2">
            {destination.description}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-16">
        {/* Logistics & Practical Intel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
            <div className="flex items-center gap-2 text-amber-500 font-mono text-xs uppercase mb-2 font-bold">
              <Shield className="h-4 w-4" />
              <span>Required Permits</span>
            </div>
            <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
              {destination.permitsRequired.map((p, idx) => (
                <li key={idx}>• {p}</li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
            <div className="flex items-center gap-2 text-amber-500 font-mono text-xs uppercase mb-2 font-bold">
              <Calendar className="h-4 w-4" />
              <span>Best Seasons</span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {destination.bestSeasons.join(", ")}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
            <div className="flex items-center gap-2 text-amber-500 font-mono text-xs uppercase mb-2 font-bold">
              <MapPin className="h-4 w-4" />
              <span>Climate & Geography</span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {destination.climateInfo || "Alpine conditions with significant day/night temperature drops."}
            </p>
          </div>
        </div>

        {/* Comprehensive Regional Field Guide Dossier */}
        {(destination.content || destination.description) && (
          <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold">
                Regional Field Dossier
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
                About {destination.name}
              </h2>
              <div className="pt-2">
                <RichTextRenderer
                  content={destination.content || destination.description}
                  className="break-words [overflow-wrap:anywhere]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tours Operating in this Region */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-1">
                Field Expeditions
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
                Tours in {destination.name}
              </h2>
            </div>
          </div>

          {tours.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8">
              <p className="text-sm text-zinc-500">
                No active scheduled group tours right now. You can request a private custom trek.
              </p>
              <Link
                href="/inquire"
                className="mt-4 inline-block px-4 py-2 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-xs"
              >
                Inquire for Private Dates
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tours.map((t) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DestinationDetailPage({ params }: DestinationPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-96 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
        </div>
      }
    >
      <DestinationDetailContent params={params} />
    </Suspense>
  );
}
