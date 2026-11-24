"use client";

import React from "react";
import { useFormContext, useFieldArray, Controller } from "react-hook-form";
import {
  TextField,
  TextArea,
  CustomSelect,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import {
  Calendar,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Mountain,
  Footprints,
  Clock,
  Home,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { TourFormData } from "../tour-form.types";
import { cn } from "@/lib/utils";

const ACCOMMODATION_OPTIONS = [
  { value: "teahouse", label: "Mountain Teahouse / Guesthouse" },
  { value: "camping", label: "Wilderness Alpine Camping" },
  { value: "hotel_lodge", label: "Standard Valley Hotel / Lodge" },
  { value: "luxury_resort", label: "Luxury Heritage Resort" },
];

export function TourItineraryTab() {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<TourFormData>();

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "itinerary",
  });

  const watchedItinerary = watch("itinerary") || [];

  // Computed summary metrics across all itinerary checkpoints
  const totalDays = fields.length;
  const maxElevation = watchedItinerary.reduce(
    (max, item) => Math.max(max, Number(item?.elevationMeters) || 0),
    0,
  );
  const totalDistance = watchedItinerary.reduce(
    (sum, item) => sum + (Number(item?.distanceKm) || 0),
    0,
  );
  const totalHours = watchedItinerary.reduce(
    (sum, item) => sum + (Number(item?.walkingHours) || 0),
    0,
  );

  const handleAddDay = () => {
    const nextDay = fields.length + 1;
    append({
      dayNumber: nextDay,
      title: `Day ${nextDay}: Route segment`,
      description: "Trek through picturesque alpine valleys and acclimatize safely.",
      elevationMeters: 3000,
      distanceKm: 10,
      walkingHours: 5,
      accommodation: "teahouse",
    });
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      move(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < fields.length - 1) {
      move(index, index + 1);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        {/* Card Header with Real-time Itinerary Statistics */}
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2 text-amber-500">
              <Calendar className="h-5 w-5" />
              <CardTitle>Day-by-Day Itinerary Builder</CardTitle>
            </div>
            <CardDescription className="mt-1">
              Detailed progression pacing, elevation checkpoints, distance, and lodging for each day.
            </CardDescription>
          </div>

          {/* Aggregate Overview Metrics Pill Strip */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono select-none">
            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/20">
              {totalDays} {totalDays === 1 ? "Day" : "Days"} Scheduled
            </span>
            {maxElevation > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center gap-1 border border-zinc-200 dark:border-zinc-700/80">
                <Mountain className="h-3.5 w-3.5 text-amber-500" />
                <span>Max: {maxElevation.toLocaleString()}m</span>
              </span>
            )}
            {totalDistance > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center gap-1 border border-zinc-200 dark:border-zinc-700/80">
                <Footprints className="h-3.5 w-3.5 text-amber-500" />
                <span>{totalDistance.toFixed(0)} km</span>
              </span>
            )}
            {totalHours > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center gap-1 border border-zinc-200 dark:border-zinc-700/80">
                <Clock className="h-3.5 w-3.5 text-amber-500" />
                <span>~{totalHours.toFixed(0)} hrs</span>
              </span>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          {/* Empty State */}
          {fields.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40">
              <div className="inline-flex p-3 rounded-2xl bg-amber-500/10 text-amber-500 mb-3">
                <Calendar className="h-8 w-8" />
              </div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                No Itinerary Checkpoints Configured
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1 mb-5">
                Every expedition requires daily progression pacing, acclimatization stops, and overnight lodging.
              </p>
              <button
                type="button"
                onClick={handleAddDay}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Create Day 1</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {fields.map((fieldItem, index) => {
                const dayNumber = index + 1;
                const currentDayData = watchedItinerary[index];
                const elevation = currentDayData?.elevationMeters;
                const distance = currentDayData?.distanceKm;
                const hours = currentDayData?.walkingHours;

                return (
                  <div
                    key={fieldItem.id}
                    className="group relative p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 hover:border-amber-500/30 transition-all shadow-xs space-y-4"
                  >
                    {/* Header: Day Badge, Live Metric Highlights & Reordering Controls */}
                    <div className="flex items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800/60 pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 font-mono font-bold text-xs tracking-wider">
                          Day {dayNumber < 10 ? `0${dayNumber}` : dayNumber}
                        </span>

                        <span className="text-xs font-mono text-zinc-400 hidden sm:inline">
                          Checkpoint #{index + 1} of {fields.length}
                        </span>

                        {/* Metric pills right in the day banner */}
                        {elevation ? (
                          <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                            <Mountain className="h-3 w-3 text-amber-500" />
                            {elevation}m
                          </span>
                        ) : null}

                        {distance ? (
                          <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                            <Footprints className="h-3 w-3 text-amber-500" />
                            {distance}km
                          </span>
                        ) : null}

                        {hours ? (
                          <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-mono text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                            <Clock className="h-3 w-3 text-amber-500" />
                            {hours}h
                          </span>
                        ) : null}
                      </div>

                      {/* Day Action Buttons: Move Up / Down & Remove */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          title="Move Day Up"
                          aria-label={`Move Day ${dayNumber} Up`}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveDown(index)}
                          disabled={index === fields.length - 1}
                          title="Move Day Down"
                          aria-label={`Move Day ${dayNumber} Down`}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-20 disabled:pointer-events-none transition-colors cursor-pointer"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>

                        {fields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            aria-label={`Remove Day ${dayNumber}`}
                            title={`Remove Day ${dayNumber}`}
                            className="inline-flex items-center gap-1 p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-xs font-medium ml-1 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="hidden md:inline">Remove</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Day Title & Pacing Metrics */}
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                      <div className="lg:col-span-3">
                        <TextField
                          label="Day Title & Route"
                          required
                          leftIcon={<MapPin className="h-4 w-4 text-amber-500" />}
                          placeholder="e.g. Namche Bazaar (3,440m) to Tengboche Monastery (3,860m)"
                          error={errors.itinerary?.[index]?.title?.message}
                          {...register(`itinerary.${index}.title` as const, {
                            required: "Day title is required",
                          })}
                        />
                      </div>

                      <div className="lg:col-span-2 grid grid-cols-3 gap-2">
                        <TextField
                          label="Elevation"
                          type="number"
                          suffix="m"
                          placeholder="3860"
                          error={errors.itinerary?.[index]?.elevationMeters?.message}
                          {...register(`itinerary.${index}.elevationMeters` as const, {
                            valueAsNumber: true,
                          })}
                        />
                        <TextField
                          label="Distance"
                          type="number"
                          suffix="km"
                          placeholder="11"
                          error={errors.itinerary?.[index]?.distanceKm?.message}
                          {...register(`itinerary.${index}.distanceKm` as const, {
                            valueAsNumber: true,
                          })}
                        />
                        <TextField
                          label="Walking"
                          type="number"
                          suffix="hrs"
                          placeholder="5"
                          error={errors.itinerary?.[index]?.walkingHours?.message}
                          {...register(`itinerary.${index}.walkingHours` as const, {
                            valueAsNumber: true,
                          })}
                        />
                      </div>
                    </div>

                    {/* Day Progression Description & Overnight Accommodation */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      <div className="lg:col-span-2">
                        <TextArea
                          label="Day Progression & Trail Highlights"
                          rows={3}
                          placeholder="Describe trail conditions, scenic mountain panoramas, acclimatization pace, suspension bridges, or village culture..."
                          error={errors.itinerary?.[index]?.description?.message}
                          {...register(`itinerary.${index}.description` as const, {
                            required: "Day description is required",
                          })}
                        />
                      </div>

                      <div className="lg:col-span-1">
                        <Controller
                          name={`itinerary.${index}.accommodation` as const}
                          control={control}
                          render={({ field }) => (
                            <CustomSelect
                              label="Overnight Accommodation"
                              value={typeof field.value === "string" ? field.value : "teahouse"}
                              onChange={field.onChange}
                              options={ACCOMMODATION_OPTIONS}
                              leftIcon={<Home className="h-4 w-4 text-amber-500" />}
                              placeholder="Select Lodging..."
                              accentColor="amber"
                            />
                          )}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Requirement 1: Prominent and convenient ADD DAY action at the BOTTOM */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleAddDay}
                  className="w-full py-4 px-6 rounded-2xl border-2 border-dashed border-amber-500/40 hover:border-amber-500 bg-amber-500/5 hover:bg-amber-500/10 dark:bg-amber-500/5 dark:hover:bg-amber-500/15 text-amber-700 dark:text-amber-400 transition-all flex flex-col sm:flex-row items-center justify-between gap-3 group cursor-pointer shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
                      <Plus className="h-5 w-5" />
                    </span>
                    <div className="text-left">
                      <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                        <span>Add Day {fields.length + 1} to Itinerary</span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold">
                          Next Stage
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Append the next trekking segment, acclimatization checkpoint, or summit approach.
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs shadow-xs transition-colors shrink-0">
                    <Plus className="h-4 w-4" />
                    <span>Add Day {fields.length + 1}</span>
                  </span>
                </button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
