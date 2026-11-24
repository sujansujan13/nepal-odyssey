"use client";

import React, { use, Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useTour } from "@/hooks/queries/use-travel";
import { ItineraryTimeline } from "./_components/itinerary-timeline";
import { AltitudeProfile } from "./_components/altitude-profile";
import { BookingSidebar } from "./_components/booking-sidebar";
import { RichTextRenderer, stripHtml } from "@/components/ui";
import {
  Clock,
  TrendingUp,
  MapPin,
  CheckCircle,
  XCircle,
  HelpCircle,
  Compass,
  ArrowRight,
  Shield,
} from "lucide-react";

interface TourPageProps {
  params: Promise<{ slug: string }>;
}

function TourDetailContent({ params }: TourPageProps) {
  const { slug } = use(params);
  const { data: tour, isLoading, isError } = useTour(slug);

  if (isLoading) {
    return (
      <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-96 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-10 w-2/3 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg" />
            <div className="h-40 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
          </div>
          <div className="h-80 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !tour) {
    notFound();
  }

  return (
    <div className="bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors pb-24">
      {/* Hero Visual Banner */}
      <div className="relative h-[60vh] min-h-[420px] bg-zinc-950 overflow-hidden">
        <img
          src={tour.coverImage}
          alt={tour.title}
          className="w-full h-full object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 pb-12 flex flex-col justify-end text-white">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 mb-3">
            <Link href="/tours" className="hover:text-amber-400 transition-colors">
              Expeditions
            </Link>
            <span>/</span>
            <span className="capitalize">{tour.activityType.replace("_", " ")}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white max-w-4xl">
            {tour.title}
          </h1>

          {/* Quick Metrics Bar */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-8 mt-6 pt-6 border-t border-white/20 text-xs sm:text-sm font-mono">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-400" />
              <span>{tour.durationDays} Days</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              <span>Max {tour.maxAltitudeMeters.toLocaleString()}m</span>
            </div>
            <div className="flex items-center gap-2 capitalize">
              <Compass className="h-4 w-4 text-amber-400" />
              <span>{tour.difficulty} Grade</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-400" />
              <span>{tour.startingPoint}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left 2 Columns: Editorial Details */}
          <div className="lg:col-span-2 space-y-12">
            {/* Overview */}
            <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mb-4">
                Expedition Overview
              </h2>
              <RichTextRenderer content={tour.overview} className="mt-2" />

              {/* Highlights List */}
              {tour.highlights && tour.highlights.length > 0 && (
                <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                  <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white mb-4">
                    Key Highlights
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {tour.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                        <CheckCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{stripHtml(h)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Altitude Acclimatization Profile */}
            <AltitudeProfile itinerary={tour.itinerary} />

            {/* Day by Day Itinerary */}
            <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-8 shadow-sm">
              <ItineraryTimeline days={tour.itinerary} />
            </section>

            {/* Inclusions & Exclusions */}
            <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2 mb-4">
                  <CheckCircle className="h-5 w-5 text-emerald-500" />
                  <span>What&apos;s Included</span>
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  {tour.included.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{stripHtml(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2 mb-4">
                  <XCircle className="h-5 w-5 text-rose-500" />
                  <span>What&apos;s Excluded</span>
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  {tour.excluded.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-rose-500 font-bold">•</span>
                      <span>{stripHtml(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* FAQs */}
            {tour.faqs && tour.faqs.length > 0 && (
              <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-8 shadow-sm">
                <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-2 mb-6">
                  <HelpCircle className="h-5 w-5 text-amber-500" />
                  <span>Frequently Asked Questions</span>
                </h3>
                <div className="space-y-6">
                  {tour.faqs.map((faq, i) => (
                    <div key={i} className="space-y-1.5">
                      <h4 className="font-serif text-base font-bold text-zinc-900 dark:text-white">
                        {faq.question}
                      </h4>
                      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Related Blog Guides */}
            {tour.relatedBlogs && tour.relatedBlogs.length > 0 && (
              <section className="pt-6">
                <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mb-6">
                  Recommended Expedition Reading
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {tour.relatedBlogs.map((b) => (
                    <Link
                      key={b.id}
                      href={`/blog/${b.slug}`}
                      className="group flex flex-col bg-white dark:bg-zinc-900 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 p-4 hover:border-amber-500 transition-colors"
                    >
                      <h4 className="font-serif font-bold text-zinc-900 dark:text-white group-hover:text-amber-500 transition-colors">
                        {b.title}
                      </h4>
                      <p className="text-xs text-zinc-500 mt-2 line-clamp-2">{b.excerpt}</p>
                      <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-3 flex items-center gap-1">
                        Read Guide <ArrowRight className="h-3 w-3" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Booking Sidebar */}
          <div className="lg:col-span-1">
            <BookingSidebar tour={tour} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TourDetailPage({ params }: TourPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-96 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-10 w-2/3 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-lg" />
              <div className="h-40 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
            </div>
            <div className="h-80 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-2xl" />
          </div>
        </div>
      }
    >
      <TourDetailContent params={params} />
    </Suspense>
  );
}
