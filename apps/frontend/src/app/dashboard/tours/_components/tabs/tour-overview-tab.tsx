"use client";

import React from "react";
import { useFormContext, Controller, useWatch } from "react-hook-form";
import {
  TextField,
  CustomSelect,
  ToggleSwitch,
  SlugField,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui";
import { useCountries, useDestinations } from "@/hooks/queries/use-travel";
import { Compass } from "lucide-react";
import type { TourFormData } from "../tour-form.types";

/**
 * Normalizes input string to clean lowercase kebab-case slug
 */
function toSlug(value: string): string {
  if (!value) return "";
  const cleanPath = value.trim().split("?")[0].split("#")[0].replace(/\/+$/, "");
  const segments = cleanPath.split("/").filter(Boolean);
  const last = segments[segments.length - 1] || cleanPath;
  return last
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function TourOverviewTab() {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<TourFormData>();

  const { data: countries = [] } = useCountries();
  const { data: destinations = [] } = useDestinations();

  // useWatch subscribes only to specific fields without triggering whole-component focus drops
  const watchedUrl = useWatch({ control, name: "url" }) || "";
  const watchedTitle = useWatch({ control, name: "title" }) || "";
  const watchedSlug = useWatch({ control, name: "slug" }) || "";

  // Auto-sync slug cleanly whenever URL or Title changes
  React.useEffect(() => {
    if (watchedUrl && watchedUrl.trim()) {
      const derived = toSlug(watchedUrl);
      setValue("slug", derived, { shouldDirty: true });
    } else if (watchedTitle && watchedTitle.trim()) {
      const derived = toSlug(watchedTitle);
      setValue("slug", derived, { shouldDirty: true });
    } else {
      setValue("slug", "", { shouldDirty: true });
    }
  }, [watchedUrl, watchedTitle, setValue]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-500">
            <Compass className="h-5 w-5" />
            <CardTitle>Core Overview & Geographic Routing</CardTitle>
          </div>
          <CardDescription>
            Specify the title, public URL slug, destination boundaries, and
            activity classification.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title, URL & Auto-derived Read-only Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              label="Tour Title"
              required
              placeholder="e.g. Everest Base Camp & Gokyo Lakes"
              error={errors.title?.message}
              {...register("title", {
                required: "Tour title is required",
                minLength: {
                  value: 5,
                  message: "Title must be at least 5 characters",
                },
              })}
            />

            <TextField
              label="URL"
              required
              noticeText="Optional custom path; auto-derives from title if empty"
              placeholder="everest-base-camp"
              error={errors.url?.message}
              {...register("url", {
                required: "URL is required",
                minLength: {
                  value: 5,
                  message: "URL must be at least 5 characters",
                },
              })}
            />

            <SlugField
              value={watchedSlug}
              error={errors.slug?.message}
            />
          </div>

          {/* Classification Selectors (Custom Radix Dropdowns) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Controller
              name="countryId"
              control={control}
              rules={{ required: "Country is required" }}
              render={({ field }) => (
                <CustomSelect
                  label="Country"
                  required
                  placeholder="Select Country..."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.countryId?.message}
                  options={countries.map((c) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                />
              )}
            />

            <Controller
              name="destinationId"
              control={control}
              rules={{ required: "Destination region is required" }}
              render={({ field }) => (
                <CustomSelect
                  label="Destination Region"
                  required
                  placeholder="Select Region..."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.destinationId?.message}
                  options={destinations.map((d) => ({
                    value: d.id,
                    label: d.name,
                  }))}
                />
              )}
            />

            <Controller
              name="activityType"
              control={control}
              render={({ field }) => (
                <CustomSelect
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
                <CustomSelect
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
          <div className="pt-6  border-t border-zinc-100 dark:border-zinc-800/80 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 divide-y md:divide-y-0 md:divide-x divide-zinc-200 dark:divide-zinc-800">
            <div className="pr-0 md:pr-12 pb-4">
              <Controller
                name="isPublished"
                control={control}
                render={({ field }) => (
                  <ToggleSwitch
                    label="Published on Catalog"
                    description="Immediately visible for public booking and discoverability"
                    align="between"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                )}
              />
            </div>

            <div className="pt-2 md:pt-0 pl-0 md:pl-6">
              <Controller
                name="isFeatured"
                control={control}
                render={({ field }) => (
                  <ToggleSwitch
                    label="Featured Flagship Tour"
                    description="Prominently highlighted on homepage showcases and carousel"
                    align="between"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                  />
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
