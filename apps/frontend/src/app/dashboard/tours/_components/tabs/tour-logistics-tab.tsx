"use client";

import React from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
  TextField,
  ListInput,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import { DollarSign } from "lucide-react";
import type { TourFormData } from "../tour-form.types";

export function TourLogisticsTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<TourFormData>();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-emerald-500">
            <DollarSign className="h-5 w-5" />
            <CardTitle>Logistics, Metrics & Investment</CardTitle>
          </div>
          <CardDescription>
            Pacing limits, high-altitude exposure thresholds, group capacities, and base retail pricing.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Key Numerical Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Duration"
              type="number"
              min={1}
              max={90}
              suffix="days"
              required
              error={errors.durationDays?.message}
              {...register("durationDays", {
                valueAsNumber: true,
                required: "Duration is required",
                min: { value: 1, message: "Must be at least 1 day" },
              })}
            />

            <TextField
              label="Maximum Altitude"
              type="number"
              min={0}
              max={8849}
              suffix="meters"
              required
              error={errors.maxAltitudeMeters?.message}
              {...register("maxAltitudeMeters", {
                valueAsNumber: true,
                required: "Max altitude is required",
                min: { value: 0, message: "Must be 0 or higher" },
              })}
            />

            <TextField
              label="Base Price per Guest"
              type="number"
              prefix="$"
              suffix="USD"
              required
              error={errors.basePriceUsd?.message}
              {...register("basePriceUsd", {
                valueAsNumber: true,
                required: "Base price is required",
                min: { value: 1, message: "Must be positive" },
              })}
            />
          </div>

          {/* Group Capacity & Departure Termini */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <TextField
              label="Min Group Size"
              type="number"
              min={1}
              required
              error={errors.groupSizeMin?.message}
              {...register("groupSizeMin", {
                valueAsNumber: true,
                min: { value: 1, message: "Minimum 1 guest" },
              })}
            />

            <TextField
              label="Max Group Size"
              type="number"
              min={1}
              required
              error={errors.groupSizeMax?.message}
              {...register("groupSizeMax", {
                valueAsNumber: true,
                min: { value: 1, message: "Minimum 1 guest" },
              })}
            />

            <TextField
              label="Starting Point"
              placeholder="e.g. Kathmandu"
              required
              error={errors.startingPoint?.message}
              {...register("startingPoint", { required: "Starting point is required" })}
            />

            <TextField
              label="Ending Point"
              placeholder="e.g. Kathmandu"
              required
              error={errors.endingPoint?.message}
              {...register("endingPoint", { required: "Ending point is required" })}
            />
          </div>

          {/* Best Seasons List */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <Controller
              name="bestSeasons"
              control={control}
              render={({ field }) => (
                <ListInput
                  label="Optimal Trekking Seasons"
                  description="Seasonal meteorological windows recommended for this expedition"
                  placeholder="e.g. Spring (March - May)"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
