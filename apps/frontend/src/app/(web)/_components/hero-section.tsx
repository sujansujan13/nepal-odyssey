"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Compass, Calendar, ArrowRight, ShieldCheck, Award } from "lucide-react";

export function HeroSection() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDestination, setSelectedDestination] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (selectedDestination) params.set("destination", selectedDestination);
    router.push(`/tours?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center bg-zinc-950 text-white overflow-hidden">
      {/* Background Cinematic Visual with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop"
          alt="Himalayan mountain peaks"
          className="w-full h-full object-cover object-center opacity-40 scale-105 animate-in fade-in zoom-in-105 duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-zinc-950/80" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center flex flex-col items-center">
        {/* Editorial Subtitle Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono uppercase tracking-wider mb-6 backdrop-blur-md">
          <Compass className="h-3.5 w-3.5 animate-spin-slow" />
          <span>Bespoke Himalayan Journeys & High-Altitude Mountaineering</span>
        </div>

        {/* Main Headline */}
        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white max-w-4xl leading-[1.1] mb-6">
          Walk Among Giants.
          <span className="block italic font-normal text-amber-400/90 text-3xl sm:text-5xl md:text-6xl mt-2">
            The Pinnacle of Himalayan Adventure.
          </span>
        </h1>

        {/* Supporting Narrative */}
        <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed mb-10 font-sans">
          From legendary ascents in the Khumbu to the forbidden canyons of Mustang, we curate private,
          doctor-backed expeditions with Nepal&apos;s most revered Sherpa mountaineers.
        </p>

        {/* Quick Search & Filter Card */}
        <form
          onSubmit={handleSearch}
          className="w-full max-w-3xl bg-white/10 dark:bg-zinc-900/80 backdrop-blur-xl border border-white/20 dark:border-zinc-800 rounded-2xl p-2.5 sm:p-3 shadow-2xl flex flex-col sm:flex-row items-center gap-2.5"
        >
          {/* Destination Selector */}
          <div className="flex-1 w-full text-left px-3 py-2 border-b sm:border-b-0 sm:border-r border-white/10 dark:border-zinc-800">
            <label htmlFor="hero-destination" className="block text-[11px] font-mono tracking-wider uppercase text-zinc-400">
              Region
            </label>
            <select
              id="hero-destination"
              value={selectedDestination}
              onChange={(e) => setSelectedDestination(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-white focus:outline-none cursor-pointer pt-1"
            >
              <option value="" className="bg-zinc-900 text-white">All Himalayan Regions</option>
              <option value="everest-region" className="bg-zinc-900 text-white">Everest (Khumbu)</option>
              <option value="annapurna-region" className="bg-zinc-900 text-white">Annapurna Sanctuary</option>
              <option value="upper-mustang" className="bg-zinc-900 text-white">Upper Mustang</option>
              <option value="langtang-valley" className="bg-zinc-900 text-white">Langtang Valley</option>
              <option value="paro-punakha-bhutan" className="bg-zinc-900 text-white">Bhutan Valleys</option>
            </select>
          </div>

          {/* Keyword Search */}
          <div className="flex-1 w-full text-left px-3 py-2">
            <label htmlFor="hero-search" className="block text-[11px] font-mono tracking-wider uppercase text-zinc-400">
              Expedition
            </label>
            <input
              id="hero-search"
              type="text"
              placeholder="e.g. Everest Base Camp, Circuit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-white placeholder-zinc-500 focus:outline-none pt-1"
            />
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 transition-all flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-amber-500/20"
          >
            <Search className="h-4 w-4" />
            <span>Discover</span>
          </button>
        </form>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mt-10 text-xs text-zinc-400">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            100% Guaranteed Departures
          </span>
          <span className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            IFMGA Certified Sherpa Guides
          </span>
          <span className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-sky-400" />
            Custom Private Itineraries
          </span>
        </div>
      </div>
    </section>
  );
}
