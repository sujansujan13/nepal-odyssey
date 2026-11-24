"use client";

import React, { useState } from "react";
import type { IItineraryDay } from "@starter/types";
import { ChevronDown, TrendingUp, Clock, Hotel, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";
import { RichTextRenderer } from "@/components/ui";

interface ItineraryTimelineProps {
  days: IItineraryDay[];
}

export function ItineraryTimeline({ days }: ItineraryTimelineProps) {
  const [expandedDay, setExpandedDay] = useState<number | null>(1);

  const toggleDay = (dayNum: number) => {
    setExpandedDay(expandedDay === dayNum ? null : dayNum);
  };

  const expandAll = () => setExpandedDay(-1);
  const collapseAll = () => setExpandedDay(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2">
        <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">
          Day-by-Day Expedition Itinerary
        </h3>
        <div className="flex items-center gap-3 text-xs font-mono text-zinc-500">
          <button
            type="button"
            onClick={expandAll}
            className="hover:text-amber-500 transition-colors"
          >
            Expand All
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={collapseAll}
            className="hover:text-amber-500 transition-colors"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {days.map((day) => {
          const isOpen = expandedDay === -1 || expandedDay === day.dayNumber;

          return (
            <div key={day.dayNumber} className="py-4">
              <button
                type="button"
                onClick={() => toggleDay(day.dayNumber)}
                className="w-full flex items-center justify-between text-left group"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-4">
                  <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 font-mono font-bold text-xs shrink-0 group-hover:bg-amber-500 group-hover:text-zinc-950 transition-colors">
                    D{day.dayNumber}
                  </div>
                  <div>
                    <h4 className="font-serif text-base sm:text-lg font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {day.title}
                    </h4>
                    {day.elevationMeters && (
                      <div className="flex items-center gap-3 text-xs font-mono text-zinc-500 mt-0.5">
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3 text-amber-500" />
                          {day.elevationMeters.toLocaleString()}m
                        </span>
                        {day.walkingHours && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {day.walkingHours} hrs hike
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-1 rounded-lg text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white">
                  <ChevronDown
                    className={cn(
                      "h-5 w-5 transition-transform duration-200",
                      isOpen && "rotate-180",
                    )}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="pt-4 pl-13 pr-4 animate-in fade-in duration-200">
                  <RichTextRenderer content={day.description} className="text-sm leading-relaxed" />

                  <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 text-xs text-zinc-500 font-mono">
                    {day.accommodation && (
                      <span className="flex items-center gap-1.5">
                        <Hotel className="h-3.5 w-3.5 text-amber-500" />
                        <span className="capitalize">{day.accommodation.replace("_", " ")}</span>
                      </span>
                    )}
                    {day.meals && day.meals.length > 0 && (
                      <span className="flex items-center gap-1.5">
                        <Utensils className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Meals: {day.meals.join(", ")}</span>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
