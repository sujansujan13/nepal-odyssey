"use client";

import React from "react";
import Link from "next/link";
import { useCountries, useDestinations } from "@/hooks/queries/use-travel";
import { ArrowRight, MapPin, Shield } from "lucide-react";

export default function DestinationsIndexPage() {
  const { data: countries = [], isLoading: loadingCountries } = useCountries();
  const { data: destinations = [], isLoading: loadingDestinations } = useDestinations();

  return (
    <div className="py-16 bg-zinc-50 dark:bg-zinc-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Banner */}
        <div className="max-w-3xl mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
            The Trans-Himalayan Scope
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Countries & Sacred Valleys
          </h1>
          <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Our expeditions span the world&apos;s greatest alpine barrier, linking the high teahouse
            routes of Nepal with the fortified dzongs of Bhutan and the arid Tibetan plateau.
          </p>
        </div>

        {/* Countries Showcase */}
        <div className="mb-20">
          <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mb-6">
            Himalayan Kingdoms & Territories
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {countries.map((country) => (
              <div
                key={country.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={country.heroImage}
                    alt={country.name}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-zinc-950/70 backdrop-blur-md text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                    {country.code}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">
                      {country.name}
                    </h3>
                    <p className="text-xs font-mono text-amber-600 dark:text-amber-400 mt-1">
                      {country.tagline}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3 line-clamp-3 leading-relaxed">
                      {country.overview}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs font-mono text-zinc-500 space-y-1">
                    <div>Best Time: {country.bestTimeToVisit}</div>
                    <div>Currency: {country.currency}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Regional Destinations Grid */}
        <div>
          <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white mb-6">
            Explore by Trekking Region
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {destinations.map((dest) => (
              <Link
                key={dest.id}
                href={`/destinations/${dest.slug}`}
                className="group flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl overflow-hidden hover:shadow-xl hover:border-amber-500/40 transition-all duration-300"
              >
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={dest.heroImage}
                    alt={dest.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                      Region
                    </span>
                    <h3 className="font-serif text-xl font-bold">{dest.name}</h3>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {dest.description}
                  </p>

                  <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-500">
                      {dest.bestSeasons[0] || "All Year"}
                    </span>
                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      View Region <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
