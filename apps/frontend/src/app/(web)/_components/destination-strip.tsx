"use client";

import React from "react";
import Link from "next/link";
import { useDestinations } from "@/hooks/queries/use-travel";
import { ArrowUpRight } from "lucide-react";

export function DestinationStrip() {
  const { data: destinations = [] } = useDestinations();

  return (
    <section className="py-20 bg-white dark:bg-zinc-900 border-y border-zinc-200 dark:border-zinc-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="text-xs font-mono uppercase tracking-widest text-amber-600 dark:text-amber-400 font-semibold mb-2">
            Sacred Geography
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Himalayan Realms
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            From the wind-carved desert canyons of Mustang to the sacred high glaciers of the Khumbu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {destinations.slice(0, 3).map((dest) => (
            <Link
              key={dest.id}
              href={`/destinations/${dest.slug}`}
              className="group relative h-96 rounded-2xl overflow-hidden shadow-lg"
            >
              <img
                src={dest.heroImage}
                alt={dest.name}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent" />

              <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono tracking-wider uppercase text-amber-400">
                    {dest.bestSeasons[0] || "Himalayas"}
                  </span>
                  <div className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:bg-amber-500 group-hover:text-zinc-950 transition-colors">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <h3 className="font-serif text-2xl font-bold">{dest.name}</h3>
                <p className="text-xs text-zinc-300 mt-2 line-clamp-2 leading-relaxed">
                  {dest.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white hover:border-amber-500 hover:text-amber-500 transition-colors"
          >
            <span>Explore All Regions & Countries</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
