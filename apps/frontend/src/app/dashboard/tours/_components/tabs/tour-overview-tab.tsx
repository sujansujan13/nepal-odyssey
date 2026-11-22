"use client";

import React from "react";
import { useFormContext, Controller } from "react-hook-form";
import {
  TextField,
  SelectField,
  ToggleSwitch,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import { useCountries, useDestinations } from "@/hooks/queries/use-travel";
import { Compass } from "lucide-react";
import type { TourFormData } from "../tour-form.types";

export function TourOverviewTab() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<TourFormData>();

  const { data: countries = [] } = useCountries();
  const { data: destinations = [] } = useDestinations();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-500">
            <Compass className="h-5 w-5" />
            <CardTitle>Core Overview & Geographic Routing</CardTitle>
          </div>
          <CardDescription>
            Specify the title, public URL slug, destination boundaries, and activity classification.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              label="Tour Title"
              required
              placeholder="e.g. Everest Base Camp & Gokyo Lakes"
              error={errors.title?.message}
              {...register("title", {
                required: "Tour title is required",
                minLength: { value: 5, message: "Title must be at least 5 characters" },
              })}
            />

            <TextField
              label="URL Slug"
              prefix="/"
              placeholder="auto-generated-from-title"
              error={errors.slug?.message}
              {...register("slug")}
            />
          </div>

          {/* Classification Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Controller
              name="countryId"
              control={control}
              rules={{ required: "Country is required" }}
              render={({ field }) => (
                <SelectField
                  label="Country"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.countryId?.message}
                  options={countries.map((c) => ({ value: c.id, label: c.name }))}
                />
              )}
            />

            <Controller
              name="destinationId"
              control={control}
              rules={{ required: "Destination region is required" }}
              render={({ field }) => (
                <SelectField
                  label="Destination Region"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.destinationId?.message}
                  options={destinations.map((d) => ({ value: d.id, label: d.name }))}
                />
              )}
            />

            <Controller
              name="activityType"
              control={control}
              render={({ field }) => (
                <SelectField
                  label="Activity Type"
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { value: "trekking", label: "Trekking" },
                    { value: "peak_climbing", label: "Peak Climbing" },
                    { value: "expedition", label: "Full Expedition" },
                    { value: "cultural_tour", label: "Cultural Tour" },
                    { value: "wildlife_safari", label: "Wildlife Safari" },
                    { value: "helicopter_tour", label: "Helicopter Tour" },
                  ]}
                />
              )}
            />

            <Controller
              name="difficulty"
              control={control}
              render={({ field }) => (
                <SelectField
                  label="Difficulty Grade"
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { value: "easy", label: "Easy (Grade I)" },
                    { value: "moderate", label: "Moderate (Grade II)" },
                    { value: "challenging", label: "Challenging (Grade III)" },
                    { value: "strenuous", label: "Strenuous (Grade IV)" },
                    { value: "extreme", label: "Extreme (Grade V)" },
                  ]}
                />
              )}
            />
          </div>

          {/* Publication & Spotlight Switches */}
          <div className=" pt-4 border-t border-zinc-100 dark:border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 gap-20">
            <Controller
              name="isPublished"
              control={control}
              render={({ field }) => (
                <ToggleSwitch
                  label="Published on Catalog"
                  description="Immediately visible for public booking and discoverability"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />

            <Controller
              name="isFeatured"
              control={control}
              render={({ field }) => (
                <ToggleSwitch
                  label="Featured Flagship Tour"
                  description="Prominently highlighted on homepage showcases and carousel"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
