"use client";

import React, { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUserBookings } from "@/hooks/queries/use-travel";
import { Search, Compass, Calendar, ArrowRight, ShieldCheck, Clock } from "lucide-react";

function BookingsLookupContent() {
  const [referenceInput, setReferenceInput] = useState("");
  const router = useRouter();
  const { data: userBookings = [], isLoading } = useUserBookings();

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referenceInput.trim()) return;
    router.push(`/bookings/${referenceInput.trim().toUpperCase()}`);
  };

  return (
    <div className="py-16 bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Banner */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
            Trip Management & Readiness
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Find Your Expedition
          </h1>
          <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Enter your booking reference code (e.g., <code>NO-2026-681C3D</code>) provided in your
            confirmation dispatch to view your live itinerary, medical protocols, and payment balance.
          </p>
        </div>

        {/* Lookup Box */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-8 shadow-xl max-w-xl mx-auto mb-16">
          <form onSubmit={handleLookup} className="space-y-4">
            <div>
              <label htmlFor="ref-input" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                Booking Reference Code
              </label>
              <div className="relative">
                <input
                  id="ref-input"
                  type="text"
                  required
                  placeholder="NO-2026-XXXXXX"
                  value={referenceInput}
                  onChange={(e) => setReferenceInput(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-base font-mono uppercase font-bold text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:ring-2 focus:ring-amber-500/20"
                />
                <Search className="h-5 w-5 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
            >
              <span>Retrieve Trip Dossier</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* User's Previous Expeditions (If authenticated) */}
        {userBookings.length > 0 && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mb-6">
              Your Booked Expeditions
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userBookings.map((b) => {
                const tour = typeof b.tourId === "object" ? (b.tourId as any) : null;

                return (
                  <Link
                    key={b.id}
                    href={`/bookings/${b.bookingReference}`}
                    className="group bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 hover:border-amber-500 transition-all shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-bold text-amber-500">
                          {b.bookingReference}
                        </span>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {b.bookingStatus}
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white group-hover:text-amber-500 transition-colors line-clamp-1">
                        {tour?.title || "Himalayan Expedition"}
                      </h3>

                      <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mt-2">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {b.startDate} &rarr; {b.endDate}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs font-mono">
                      <span className="text-zinc-500">{b.travelersCount} Traveler(s)</span>
                      <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                        View Dossier <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookingsLookupPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 max-w-4xl mx-auto px-4 sm:px-6">
          <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
        </div>
      }
    >
      <BookingsLookupContent />
    </Suspense>
  );
}
