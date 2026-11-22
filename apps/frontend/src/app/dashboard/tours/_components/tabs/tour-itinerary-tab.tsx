"use client";

import React from "react";
import { useFormContext, useFieldArray, Controller } from "react-hook-form";
import {
  TextField,
  TextArea,
  SelectField,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import { Calendar, Plus, Trash2 } from "lucide-react";
import type { TourFormData } from "../tour-form.types";

export function TourItineraryTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<TourFormData>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "itinerary",
  });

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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <div className="flex items-center gap-2 text-amber-500">
              <Calendar className="h-5 w-5" />
              <CardTitle>Day-by-Day Itinerary Builder</CardTitle>
            </div>
            <CardDescription>
              Detailed progression pacing, elevation checkpoints, distance, and lodging for each day.
            </CardDescription>
          </div>

          <button
            type="button"
            onClick={handleAddDay}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-mono text-xs font-bold transition-colors border border-amber-500/30"
          >
            <Plus className="h-4 w-4" />
            <span>Add Day ({fields.length + 1})</span>
          </button>
        </CardHeader>

        <CardContent className="space-y-4 pt-2">
          {fields.map((fieldItem, index) => {
            const dayNumber = index + 1;
            return (
              <div
                key={fieldItem.id}
                className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60 space-y-4 transition-colors"
              >
                {/* Header with Day Badge & Delete */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 font-mono font-bold text-xs">
                      Day {dayNumber}
                    </span>
                    <span className="text-xs font-mono text-zinc-400">
                      Checkpoint #{index + 1}
                    </span>
                  </div>

                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      aria-label={`Remove Day ${dayNumber}`}
                      className="inline-flex items-center gap-1 p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-xs font-medium"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  )}
                </div>

                {/* Day Title & Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    label="Day Title"
                    required
                    placeholder="e.g. Namche Bazaar to Tengboche (3,860m)"
                    error={errors.itinerary?.[index]?.title?.message}
                    {...register(`itinerary.${index}.title` as const, {
                      required: "Day title is required",
                    })}
                  />

                  <div className="grid grid-cols-3 gap-2">
                    <TextField
                      label="Elevation"
                      type="number"
                      suffix="m"
                      {...register(`itinerary.${index}.elevationMeters` as const, {
                        valueAsNumber: true,
                      })}
                    />
                    <TextField
                      label="Distance"
                      type="number"
                      suffix="km"
                      {...register(`itinerary.${index}.distanceKm` as const, {
                        valueAsNumber: true,
                      })}
                    />
                    <TextField
                      label="Walking"
                      type="number"
                      suffix="hrs"
                      {...register(`itinerary.${index}.walkingHours` as const, {
                        valueAsNumber: true,
                      })}
                    />
                  </div>
                </div>

                {/* Day Description & Lodging */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <TextArea
                      label="Day Progression Description"
                      rows={2}
                      placeholder="Terrain characteristics, acclimatization stops, prayer flags, and suspension bridges..."
                      error={errors.itinerary?.[index]?.description?.message}
                      {...register(`itinerary.${index}.description` as const, {
                        required: "Day description is required",
                      })}
                    />
                  </div>

                  <Controller
                    name={`itinerary.${index}.accommodation` as const}
                    control={control}
                    render={({ field }) => (
                      <SelectField
                        label="Accommodation"
                        value={typeof field.value === "string" ? field.value : "teahouse"}
                        onChange={field.onChange}
                        options={[
                          { value: "teahouse", label: "Mountain Teahouse" },
                          { value: "camping", label: "Wilderness Camping" },
                          { value: "hotel_lodge", label: "Standard Lodge / Hotel" },
                          { value: "luxury_resort", label: "Luxury Heritage Resort" },
                        ]}
                      />
                    )}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
