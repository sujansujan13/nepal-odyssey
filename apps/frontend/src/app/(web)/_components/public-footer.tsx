"use client";

import React from "react";
import Link from "next/link";
import { Mountain, Mail, MapPin, Shield, Heart } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand & Ethos */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Mountain className="h-5 w-5" />
            </div>
            <span className="font-serif text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Nepal Odyssey
            </span>
          </Link>
          <p className="text-sm leading-relaxed max-w-sm text-zinc-600 dark:text-zinc-400">
            Crafting uncompromising high-altitude expeditions, remote trans-Himalayan journeys, and
            transformational cultural treks across Nepal, Bhutan, and Tibet.
          </p>
          <div className="flex items-center gap-4 text-xs pt-2 text-zinc-500">
            <span className="flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-amber-500" />
              Wilderness Medical Certified
            </span>
            <span className="flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-emerald-500" />
              Ethical Porter Welfare
            </span>
          </div>
        </div>

        {/* Featured Expeditions */}
        <div className="flex flex-col gap-3">
          <h4 className="font-semibold text-zinc-900 dark:text-white text-sm tracking-wide">
            Expeditions
          </h4>
          <ul className="flex flex-col gap-2 text-sm">
            <li>
              <Link href="/tours/everest-base-camp-kala-patthar" className="hover:text-amber-500 transition-colors">
                Everest Base Camp & Kala Patthar
              </Link>
            </li>
            <li>
              <Link href="/tours/annapurna-circuit-thorong-la-pass" className="hover:text-amber-500 transition-colors">
                Annapurna Circuit via Thorong La
              </Link>
            </li>
            <li>
              <Link href="/tours/upper-mustang-lo-manthang-kingdom" className="hover:text-amber-500 transition-colors">
                Upper Mustang Kingdom
              </Link>
            </li>
            <li>
              <Link href="/tours/druk-path-tigers-nest-bhutan" className="hover:text-amber-500 transition-colors">
                Druk Path & Tiger's Nest Bhutan
              </Link>
            </li>
            <li>
              <Link href="/tours" className="text-amber-600 dark:text-amber-400 font-medium hover:underline pt-1">
                View All Expeditions →
              </Link>
            </li>
          </ul>
        </div>

        {/* Himalayan Regions */}
        <div className="flex flex-col gap-3">
          <h4 className="font-semibold text-zinc-900 dark:text-white text-sm tracking-wide">
            Destinations
          </h4>
          <ul className="flex flex-col gap-2 text-sm">
            <li>
              <Link href="/destinations/everest-region" className="hover:text-amber-500 transition-colors">
                Everest (Khumbu) Valley
              </Link>
            </li>
            <li>
              <Link href="/destinations/annapurna-region" className="hover:text-amber-500 transition-colors">
                Annapurna Sanctuary
              </Link>
            </li>
            <li>
              <Link href="/destinations/upper-mustang" className="hover:text-amber-500 transition-colors">
                Upper Mustang Rain Shadow
              </Link>
            </li>
            <li>
              <Link href="/destinations/langtang-valley" className="hover:text-amber-500 transition-colors">
                Langtang & Gosainkunda
              </Link>
            </li>
            <li>
              <Link href="/destinations/paro-punakha-bhutan" className="hover:text-amber-500 transition-colors">
                Bhutan Royal Valleys
              </Link>
            </li>
          </ul>
        </div>

        {/* Field Notes & Contact */}
        <div className="flex flex-col gap-3">
          <h4 className="font-semibold text-zinc-900 dark:text-white text-sm tracking-wide">
            Expedition Desk
          </h4>
          <div className="text-sm flex flex-col gap-2 text-zinc-600 dark:text-zinc-400">
            <p className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <span>Thamel Marg, Kathmandu 44600, Nepal</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-amber-500 shrink-0" />
              <a href="mailto:expeditions@nepalodyssey.com" className="hover:underline">
                expeditions@nepalodyssey.com
              </a>
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/inquire"
              className="inline-block text-xs font-semibold px-3.5 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white hover:bg-amber-500 hover:text-black transition-colors"
            >
              Request Custom Itinerary
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-200 dark:border-zinc-800 py-6 text-xs text-center text-zinc-500">
        <p>© 2026 Nepal Odyssey Expeditions Pvt. Ltd. All rights reserved.</p>
      </div>
    </footer>
  );
}
